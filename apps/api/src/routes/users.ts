import { Router, Response } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase.js';
import { authenticate, AuthRequest } from '../middleware/authenticate.js';
import redis, { keys } from '../lib/redis.js';

const router = Router();

// -------------------------
// Public profile (limited fields)
// -------------------------
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  // Check if viewer is blocked
  const { data: block } = await supabase
    .from('blocked_users')
    .select('blocker_id')
    .eq('blocker_id', id)
    .eq('blocked_id', req.user!.sub)
    .maybeSingle();

  if (block) { res.status(404).json({ error: 'User not found' }); return; }

  const { data: user, error } = await supabase
    .from('users')
    .select('id, display_name, avatar_url, bio, verified_type, verified_domain, interests, created_at')
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle();

  if (error || !user) { res.status(404).json({ error: 'User not found' }); return; }

  // Check if active
  const loc = await redis.exists(keys.userLocation(id));

  res.json({ user: { ...user, is_active: loc === 1 } });
});

// -------------------------
// Block / Unblock
// -------------------------
router.post('/block', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({ user_id: z.string().uuid(), reason: z.string().max(200).optional() });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid payload' }); return; }
  if (parse.data.user_id === req.user!.sub) { res.status(400).json({ error: 'Cannot block yourself' }); return; }

  const { error } = await supabase
    .from('blocked_users')
    .upsert(
      { blocker_id: req.user!.sub, blocked_id: parse.data.user_id, reason: parse.data.reason ?? null },
      { onConflict: 'blocker_id,blocked_id' }
    );

  if (error) { res.status(500).json({ error: 'Block failed' }); return; }
  res.json({ message: 'User blocked' });
});

router.delete('/block/:id', authenticate, async (req: AuthRequest, res: Response) => {
  await supabase
    .from('blocked_users')
    .delete()
    .eq('blocker_id', req.user!.sub)
    .eq('blocked_id', req.params.id);
  res.json({ message: 'User unblocked' });
});

router.get('/blocked/list', authenticate, async (req: AuthRequest, res: Response) => {
  const { data } = await supabase
    .from('blocked_users')
    .select('blocked_id, created_at, users!blocked_users_blocked_id_fkey(display_name, avatar_url)')
    .eq('blocker_id', req.user!.sub)
    .order('created_at', { ascending: false });
  res.json({ blocked: data ?? [] });
});

// -------------------------
// Settings
// -------------------------
router.patch('/settings', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    interests: z.array(z.string().min(2).max(30)).max(8).optional(),
    preferred_radius_km: z.number().min(0.2).max(10).optional(),
    quiet_hours_start: z.number().int().min(0).max(23).optional(),
    quiet_hours_end: z.number().int().min(0).max(23).optional(),
    onboarded: z.boolean().optional(),
  });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid settings', details: parse.error.issues }); return; }

  const { data, error } = await supabase
    .from('users')
    .update(parse.data)
    .eq('id', req.user!.sub)
    .select()
    .single();

  if (error) { res.status(500).json({ error: 'Update failed' }); return; }
  res.json({ user: data });
});

// -------------------------
// Account deletion (soft)
// -------------------------
router.delete('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const userId = req.user!.sub;
  await Promise.all([
    supabase
      .from('users')
      .update({
        deleted_at: new Date().toISOString(),
        email: `deleted-${userId}@nearnow.invalid`,
        display_name: 'Deleted User',
        avatar_url: null,
        bio: null,
        is_active: false,
      })
      .eq('id', userId),
    redis.del(keys.userLocation(userId)),
    redis.del(keys.pushSub(userId)),
  ]);
  res.json({ message: 'Account scheduled for deletion' });
});

// -------------------------
// Data export (DPDP compliance)
// -------------------------
router.get('/me/export', authenticate, async (req: AuthRequest, res: Response) => {
  const userId = req.user!.sub;
  const [{ data: user }, { data: joins }, { data: blocks }] = await Promise.all([
    supabase.from('users').select('*').eq('id', userId).single(),
    supabase.from('room_joins').select('*').eq('user_id', userId),
    supabase.from('blocked_users').select('*').eq('blocker_id', userId),
  ]);

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="nearnow-export-${userId}.json"`);
  res.json({
    exported_at: new Date().toISOString(),
    user,
    room_history: joins ?? [],
    blocked_users: blocks ?? [],
  });
});

export default router;
