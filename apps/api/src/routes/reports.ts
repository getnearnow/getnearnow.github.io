import { Router, Response } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase.js';
import { authenticate, AuthRequest } from '../middleware/authenticate.js';

const router = Router();

const CATEGORIES = ['spam', 'harassment', 'impersonation', 'inappropriate', 'safety', 'other'] as const;

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    target_id: z.string().uuid().optional(),
    room_id: z.string().optional(),
    category: z.enum(CATEGORIES),
    details: z.string().max(1000).optional(),
  });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid report' }); return; }
  if (!parse.data.target_id && !parse.data.room_id) {
    res.status(400).json({ error: 'Must specify target_id or room_id' }); return;
  }

  const { error } = await supabase.from('reports').insert({
    reporter_id: req.user!.sub,
    ...parse.data,
    details: parse.data.details ?? null,
  });

  if (error) { res.status(500).json({ error: 'Report submission failed' }); return; }
  res.status(201).json({ message: 'Report submitted. Our team will review within 24 hours.' });
});

export default router;
