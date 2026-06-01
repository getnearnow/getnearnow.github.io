import { Router, Response } from 'express';
import { z } from 'zod';
import redis, { keys, TTL } from '../lib/redis.js';
import { encode } from '../lib/geohash.js';
import { supabase } from '../lib/supabase.js';
import { recordActivity } from '../lib/streaks.js';
import { authenticate, AuthRequest } from '../middleware/authenticate.js';

const router = Router();

router.put('/', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid coordinates' }); return; }

  const { lat, lng } = parse.data;
  const geohash = encode(lat, lng);
  const userId = req.user!.sub;

  await redis.hset(keys.userLocation(userId), {
    geohash, lat: String(lat), lng: String(lng), updated_at: new Date().toISOString(),
  });
  await redis.expire(keys.userLocation(userId), TTL.USER_LOCATION_SECONDS);

  await Promise.all([
    supabase
      .from('users')
      .update({ is_active: true, last_active: new Date().toISOString() })
      .eq('id', userId),
    recordActivity(userId),
  ]);

  res.json({ geohash });
});

router.delete('/', authenticate, async (req: AuthRequest, res: Response) => {
  const userId = req.user!.sub;
  await redis.del(keys.userLocation(userId));
  await supabase.from('users').update({ is_active: false }).eq('id', userId);
  res.json({ message: 'Location cleared' });
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const data = await redis.hgetall(keys.userLocation(req.user!.sub));
  if (!data?.geohash) { res.json({ active: false }); return; }
  res.json({ active: true, geohash: data.geohash, updated_at: data.updated_at });
});

export default router;
