import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import redis, { keys } from '../lib/redis.js';
import { encode, distanceKm } from '../lib/geohash.js';
import { supabase } from '../lib/supabase.js';
import { authenticate, AuthRequest } from '../middleware/authenticate.js';
import { roomCreateLimiter } from '../middleware/rateLimit.js';
import { sendPushToUser } from '../lib/push.js';
import { Room, ActivityType, VibeTag, VIBE_TAGS, RoomRedisHash } from '../types/index.js';

const router = Router();

const activityTypes: ActivityType[] = [
  'coffee-chat', 'lunch', 'study-session', 'coworking',
  'quick-chat', 'networking', 'coding', 'brainstorm', 'other',
];

/** Average urban walking speed ≈ 4.5 km/h */
function walkMinutes(km: number): number {
  return Math.max(1, Math.round((km / 4.5) * 60));
}

function parseRoom(
  id: string,
  data: RoomRedisHash,
  userLat?: number,
  userLng?: number,
  onwayCount = 0
): Room {
  const lat = parseFloat(data.lat);
  const lng = parseFloat(data.lng);
  const distance_km = userLat != null && userLng != null
    ? Math.round(distanceKm(userLat, userLng, lat, lng) * 100) / 100
    : undefined;
  return {
    id,
    title: data.title,
    activity: data.activity as ActivityType,
    description: data.description || null,
    icebreaker: data.icebreaker || null,
    vibe_tags: (data.vibe_tags || '').split(',').filter(Boolean) as VibeTag[],
    host_id: data.host_id,
    host_name: data.host_name,
    host_verified_type: data.host_verified_type || null,
    lat, lng,
    geohash: data.geohash,
    max_capacity: parseInt(data.max_capacity),
    current_count: parseInt(data.current_count),
    onway_count: onwayCount,
    ttl_minutes: parseInt(data.ttl_minutes),
    created_at: data.created_at,
    expires_at: data.expires_at,
    distance_km,
    walk_minutes: distance_km !== undefined ? walkMinutes(distance_km) : undefined,
  };
}

// ============================================================
// Anti-fragmentation pre-flight check
// ============================================================
router.get('/check-fragmentation', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    lat: z.coerce.number(),
    lng: z.coerce.number(),
    activity: z.enum(activityTypes as [ActivityType, ...ActivityType[]]),
  });
  const parse = schema.safeParse(req.query);
  if (!parse.success) { res.status(400).json({ error: 'Invalid query' }); return; }

  const { lat, lng, activity } = parse.data;

  const nearby = await redis.call(
    'GEOSEARCH', keys.roomsGeo,
    'FROMLONLAT', String(lng), String(lat),
    'BYRADIUS', '0.15', 'km', 'ASC', 'COUNT', '10'
  ) as string[];

  const candidates: Room[] = [];
  for (const roomId of nearby) {
    const data = await redis.hgetall(keys.room(roomId));
    if (!data?.title) continue;
    if (data.activity !== activity) continue;
    candidates.push(parseRoom(roomId, data as unknown as RoomRedisHash, lat, lng));
  }

  res.json({ candidates });
});

// ============================================================
// Create room
// ============================================================
router.post('/', authenticate, roomCreateLimiter, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    title: z.string().min(3).max(80),
    activity: z.enum(activityTypes as [ActivityType, ...ActivityType[]]),
    description: z.string().max(200).optional(),
    icebreaker: z.string().max(140).optional(),
    vibe_tags: z.array(z.enum(VIBE_TAGS as [VibeTag, ...VibeTag[]])).max(2).optional(),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    max_capacity: z.number().int().min(2).max(20).default(6),
    ttl_minutes: z.number().int().min(15).max(180).default(60),
  });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid payload', details: parse.error.issues }); return; }

  const { title, activity, description, icebreaker, vibe_tags, lat, lng, max_capacity, ttl_minutes } = parse.data;
  const user = req.user!;

  const { data: dbUser } = await supabase.from('users').select('verified_type').eq('id', user.sub).single();

  const id = uuidv4();
  const geohash = encode(lat, lng);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttl_minutes * 60 * 1000);

  const roomData = {
    title,
    activity,
    description: description ?? '',
    icebreaker: icebreaker ?? '',
    vibe_tags: (vibe_tags ?? []).join(','),
    host_id: user.sub,
    host_name: user.display_name,
    host_verified_type: dbUser?.verified_type ?? '',
    lat: String(lat),
    lng: String(lng),
    geohash,
    max_capacity: String(max_capacity),
    current_count: '1',
    ttl_minutes: String(ttl_minutes),
    created_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
  };

  await redis.hset(keys.room(id), roomData);
  await redis.expire(keys.room(id), ttl_minutes * 60);
  await redis.geoadd(keys.roomsGeo, lng, lat, id);
  await redis.sadd(keys.roomMembers(id), user.sub);
  await redis.expire(keys.roomMembers(id), ttl_minutes * 60);

  await supabase.from('room_joins').insert({ room_id: id, user_id: user.sub });

  res.status(201).json({ room: parseRoom(id, roomData as RoomRedisHash) });
});

// ============================================================
// Nearby feed
// ============================================================
router.get('/nearby', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    radius_km: z.coerce.number().min(0.1).max(10).default(2),
  });
  const parse = schema.safeParse(req.query);
  if (!parse.success) { res.status(400).json({ error: 'Invalid query params' }); return; }

  const { lat, lng, radius_km } = parse.data;

  const nearby = await redis.call(
    'GEOSEARCH', keys.roomsGeo,
    'FROMLONLAT', String(lng), String(lat),
    'BYRADIUS', String(radius_km), 'km',
    'ASC', 'COUNT', '50'
  ) as string[];

  if (!nearby.length) { res.json({ rooms: [] }); return; }

  const userId = req.user!.sub;
  const [{ data: blocked }, { data: blockedBy }] = await Promise.all([
    supabase.from('blocked_users').select('blocked_id').eq('blocker_id', userId),
    supabase.from('blocked_users').select('blocker_id').eq('blocked_id', userId),
  ]);
  const blocklist = new Set([
    ...(blocked ?? []).map((r) => r.blocked_id),
    ...(blockedBy ?? []).map((r) => r.blocker_id),
  ]);

  const rooms: Room[] = [];
  await Promise.all(
    nearby.map(async (roomId) => {
      const data = await redis.hgetall(keys.room(roomId));
      if (!data?.title) return;
      if (blocklist.has(data.host_id)) return;
      const onway = await redis.scard(keys.roomOnway(roomId));
      rooms.push(parseRoom(roomId, data as unknown as RoomRedisHash, lat, lng, onway));
    })
  );

  const activity = (req.query.activity as string | undefined)?.trim();
  const filtered = rooms
    .filter((r) => r.current_count < r.max_capacity)
    .filter((r) => !activity || activity === 'all' || r.activity === activity)
    .sort((a, b) => (a.distance_km ?? 0) - (b.distance_km ?? 0));

  res.json({ rooms: filtered });
});

// ============================================================
// Public room preview (no auth)
// ============================================================
router.get('/:id/public', async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = await redis.hgetall(keys.room(id));
  if (!data?.title) { res.status(404).json({ error: 'Room not found or expired' }); return; }

  const onway = await redis.scard(keys.roomOnway(id));
  const room = parseRoom(id, data as unknown as RoomRedisHash, undefined, undefined, onway);

  // Strip sensitive fields for public view
  const publicRoom = {
    id: room.id,
    title: room.title,
    activity: room.activity,
    description: room.description,
    vibe_tags: room.vibe_tags,
    host_name: room.host_name,
    host_verified_type: room.host_verified_type,
    max_capacity: room.max_capacity,
    current_count: room.current_count,
    onway_count: room.onway_count,
    ttl_minutes: room.ttl_minutes,
    expires_at: room.expires_at,
    // intentionally omitted: lat/lng/geohash/host_id/icebreaker
  };

  res.json({ room: publicRoom });
});

// ============================================================
// Get room by ID (authenticated)
// ============================================================
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const data = await redis.hgetall(keys.room(id));
  if (!data?.title) { res.status(404).json({ error: 'Room not found or expired' }); return; }

  const [members, onway] = await Promise.all([
    redis.smembers(keys.roomMembers(id)),
    redis.scard(keys.roomOnway(id)),
  ]);

  res.json({
    room: parseRoom(id, data as unknown as RoomRedisHash, undefined, undefined, onway),
    is_member: members.includes(req.user!.sub),
    is_onway: (await redis.sismember(keys.roomOnway(id), req.user!.sub)) === 1,
    member_count: members.length,
  });
});

// ============================================================
// Join room
// ============================================================
router.post('/:id/join', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.sub;

  const data = await redis.hgetall(keys.room(id));
  if (!data?.title) { res.status(404).json({ error: 'Room not found or expired' }); return; }

  const isMember = await redis.sismember(keys.roomMembers(id), userId);
  if (isMember) { res.json({ message: 'Already a member' }); return; }

  const currentCount = parseInt(data.current_count);
  const maxCapacity = parseInt(data.max_capacity);
  if (currentCount >= maxCapacity) {
    res.status(409).json({ error: 'Room is full' });
    return;
  }

  const [{ data: hostBlocked }, { data: meBlocked }] = await Promise.all([
    supabase.from('blocked_users').select('blocker_id').eq('blocker_id', data.host_id).eq('blocked_id', userId).maybeSingle(),
    supabase.from('blocked_users').select('blocker_id').eq('blocker_id', userId).eq('blocked_id', data.host_id).maybeSingle(),
  ]);
  if (hostBlocked || meBlocked) { res.status(403).json({ error: 'Unable to join this room' }); return; }

  await redis.sadd(keys.roomMembers(id), userId);
  await redis.hincrby(keys.room(id), 'current_count', 1);
  await redis.srem(keys.roomOnway(id), userId); // clear on-the-way

  await supabase.from('room_joins').insert({ room_id: id, user_id: userId });

  // Increment meet-count for today's recap
  const today = new Date().toISOString().slice(0, 10);
  await redis.incr(keys.dayMeetCount(userId, today));
  await redis.expire(keys.dayMeetCount(userId, today), 86400);

  if (data.host_id !== userId) {
    void notifyHostOfJoin(data.host_id, req.user!.display_name, data.title);
  }

  res.json({ message: 'Joined room' });
});

async function notifyHostOfJoin(hostId: string, joinerName: string, roomTitle: string) {
  try {
    const { data: host } = await supabase
      .from('users')
      .select('quiet_hours_start, quiet_hours_end')
      .eq('id', hostId)
      .single();

    if (host) {
      const istNow = new Date(Date.now() + 330 * 60_000);
      const hour = istNow.getUTCHours();
      const inQuiet =
        host.quiet_hours_start <= host.quiet_hours_end
          ? hour >= host.quiet_hours_start && hour < host.quiet_hours_end
          : hour >= host.quiet_hours_start || hour < host.quiet_hours_end;
      if (inQuiet) return;
    }

    await sendPushToUser(hostId, {
      title: `${joinerName} joined your room`,
      body: `${roomTitle} just got 1 more`,
      url: '/home',
    });
  } catch (e) {
    console.error('[notify] failed:', e);
  }
}

// ============================================================
// On the way / cancel on the way
// ============================================================
router.post('/:id/onway', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.sub;

  const data = await redis.hgetall(keys.room(id));
  if (!data?.title) { res.status(404).json({ error: 'Room not found' }); return; }

  const isMember = await redis.sismember(keys.roomMembers(id), userId);
  if (!isMember) { res.status(403).json({ error: 'Join the room first' }); return; }

  const ttl = await redis.ttl(keys.room(id));
  await redis.sadd(keys.roomOnway(id), userId);
  if (ttl > 0) await redis.expire(keys.roomOnway(id), ttl);

  if (data.host_id !== userId) {
    void sendPushToUser(data.host_id, {
      title: `${req.user!.display_name} is on the way`,
      body: data.title,
      url: `/room/${id}`,
    });
  }

  res.json({ message: 'Marked on the way' });
});

router.delete('/:id/onway', authenticate, async (req: AuthRequest, res: Response) => {
  await redis.srem(keys.roomOnway(req.params.id), req.user!.sub);
  res.json({ message: 'Cleared on-the-way status' });
});

// ============================================================
// Leave
// ============================================================
router.delete('/:id/leave', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.sub;

  const data = await redis.hgetall(keys.room(id));
  if (!data?.title) { res.status(404).json({ error: 'Room not found' }); return; }

  const isMember = await redis.sismember(keys.roomMembers(id), userId);
  if (!isMember) { res.status(400).json({ error: 'Not a member' }); return; }

  await redis.srem(keys.roomMembers(id), userId);
  await redis.srem(keys.roomOnway(id), userId);
  const newCount = await redis.hincrby(keys.room(id), 'current_count', -1);

  if (data.host_id === userId && newCount <= 0) {
    await redis.del(keys.room(id));
    await redis.del(keys.roomMembers(id));
    await redis.del(keys.roomOnway(id));
    await redis.del(keys.chatHistory(id));
    await redis.zrem(keys.roomsGeo, id);
  }

  await supabase
    .from('room_joins')
    .update({ left_at: new Date().toISOString() })
    .eq('room_id', id).eq('user_id', userId).is('left_at', null);

  res.json({ message: 'Left room' });
});

// ============================================================
// Delete (owner)
// ============================================================
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const data = await redis.hgetall(keys.room(id));
  if (!data?.title) { res.status(404).json({ error: 'Room not found' }); return; }
  if (data.host_id !== req.user!.sub) { res.status(403).json({ error: 'Not the room owner' }); return; }

  await redis.del(keys.room(id));
  await redis.del(keys.roomMembers(id));
  await redis.del(keys.roomOnway(id));
  await redis.del(keys.chatHistory(id));
  await redis.zrem(keys.roomsGeo, id);

  res.json({ message: 'Room deleted' });
});

// ============================================================
// Chat
// ============================================================
router.get('/:id/chat', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const isMember = await redis.sismember(keys.roomMembers(id), req.user!.sub);
  if (!isMember) { res.status(403).json({ error: 'Not a room member' }); return; }

  const raw = await redis.lrange(keys.chatHistory(id), -50, -1);
  const messages = raw.map((m) => JSON.parse(m));
  res.json({ messages });
});

router.post('/:id/chat', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const schema = z.object({ content: z.string().min(1).max(500).trim() });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid message' }); return; }

  const isMember = await redis.sismember(keys.roomMembers(id), req.user!.sub);
  if (!isMember) { res.status(403).json({ error: 'Not a room member' }); return; }

  const message = {
    id: uuidv4(),
    room_id: id,
    user_id: req.user!.sub,
    display_name: req.user!.display_name,
    content: parse.data.content,
    created_at: new Date().toISOString(),
  };

  const roomTtl = await redis.ttl(keys.room(id));
  if (roomTtl <= 0) { res.status(404).json({ error: 'Room expired' }); return; }

  await redis.rpush(keys.chatHistory(id), JSON.stringify(message));
  await redis.ltrim(keys.chatHistory(id), -50, -1);
  await redis.expire(keys.chatHistory(id), roomTtl);

  res.status(201).json({ message });
});

export default router;
