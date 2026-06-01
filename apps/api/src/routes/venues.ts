import { Router, Response } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase.js';
import { authenticate, AuthRequest } from '../middleware/authenticate.js';
import { distanceKm } from '../lib/geohash.js';

const router = Router();

router.get('/nearby', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    radius_km: z.coerce.number().min(0.1).max(20).default(3),
  });
  const parse = schema.safeParse(req.query);
  if (!parse.success) { res.status(400).json({ error: 'Invalid query' }); return; }

  const { lat, lng, radius_km } = parse.data;

  const { data: all } = await supabase.from('venues').select('*');
  const filtered = (all ?? [])
    .map((v) => ({ ...v, distance_km: Math.round(distanceKm(lat, lng, v.lat, v.lng) * 100) / 100 }))
    .filter((v) => v.distance_km <= radius_km)
    .sort((a, b) => a.distance_km - b.distance_km)
    .slice(0, 20);

  res.json({ venues: filtered });
});

router.get('/search', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({ q: z.string().min(1).max(60) });
  const parse = schema.safeParse(req.query);
  if (!parse.success) { res.json({ venues: [] }); return; }

  const { data } = await supabase
    .from('venues')
    .select('*')
    .ilike('name', `%${parse.data.q}%`)
    .limit(15);
  res.json({ venues: data ?? [] });
});

router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { data, error } = await supabase
    .from('venues')
    .select('*')
    .eq('id', req.params.id)
    .single();
  if (error || !data) { res.status(404).json({ error: 'Venue not found' }); return; }
  res.json({ venue: data });
});

export default router;
