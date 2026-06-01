import { Router, Response } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase.js';
import { authenticate, AuthRequest } from '../middleware/authenticate.js';

const router = Router();

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({ user_id: z.string().uuid(), note: z.string().max(140).optional() });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid payload' }); return; }
  if (parse.data.user_id === req.user!.sub) { res.status(400).json({ error: 'Cannot save yourself' }); return; }

  await supabase.from('saved_people').upsert(
    { saver_id: req.user!.sub, saved_id: parse.data.user_id, note: parse.data.note ?? null },
    { onConflict: 'saver_id,saved_id' }
  );
  res.json({ message: 'Saved' });
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  await supabase
    .from('saved_people')
    .delete()
    .eq('saver_id', req.user!.sub)
    .eq('saved_id', req.params.id);
  res.json({ message: 'Removed' });
});

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { data } = await supabase
    .from('saved_people')
    .select('saved_id, note, saved_at, users!saved_people_saved_id_fkey(id, display_name, avatar_url, verified_type, bio)')
    .eq('saver_id', req.user!.sub)
    .order('saved_at', { ascending: false });

  res.json({ saved: data ?? [] });
});

export default router;
