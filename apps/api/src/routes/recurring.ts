import { Router, Response } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase.js';
import { authenticate, AuthRequest } from '../middleware/authenticate.js';
import { computeNextRun } from '../lib/schedule.js';

const router = Router();

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    title: z.string().min(3).max(80),
    activity: z.string(),
    description: z.string().max(200).optional(),
    venue_id: z.string().uuid().optional(),
    lat: z.number(),
    lng: z.number(),
    max_capacity: z.number().int().min(2).max(20).default(6),
    ttl_minutes: z.number().int().min(15).max(180).default(60),
    day_of_week: z.number().int().min(0).max(6),
    hour_of_day: z.number().int().min(0).max(23),
  });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid payload', details: parse.error.issues }); return; }

  const next_run_at = computeNextRun(parse.data.day_of_week, parse.data.hour_of_day);

  const { data, error } = await supabase
    .from('recurring_rooms')
    .insert({ ...parse.data, owner_id: req.user!.sub, next_run_at: next_run_at.toISOString() })
    .select()
    .single();

  if (error) { res.status(500).json({ error: 'Create failed' }); return; }
  res.status(201).json({ recurring: data });
});

router.get('/mine', authenticate, async (req: AuthRequest, res: Response) => {
  const { data } = await supabase
    .from('recurring_rooms')
    .select('*, venue:venues(name, category, address)')
    .eq('owner_id', req.user!.sub)
    .order('next_run_at', { ascending: true });

  res.json({ recurring: data ?? [] });
});

router.patch('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({ active: z.boolean().optional() });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid payload' }); return; }

  const { error } = await supabase
    .from('recurring_rooms')
    .update(parse.data)
    .eq('id', req.params.id)
    .eq('owner_id', req.user!.sub);

  if (error) { res.status(500).json({ error: 'Update failed' }); return; }
  res.json({ message: 'Updated' });
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  await supabase
    .from('recurring_rooms')
    .delete()
    .eq('id', req.params.id)
    .eq('owner_id', req.user!.sub);
  res.json({ message: 'Deleted' });
});

export default router;
