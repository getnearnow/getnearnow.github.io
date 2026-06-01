import { Router, Response } from 'express';
import { supabase } from '../lib/supabase.js';
import { authenticate, AuthRequest } from '../middleware/authenticate.js';

const router = Router();

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const { data } = await supabase
    .from('streaks')
    .select('*')
    .eq('user_id', req.user!.sub)
    .maybeSingle();

  res.json({
    current_count: data?.current_count ?? 0,
    best_count: data?.best_count ?? 0,
    last_active_date: data?.last_active_date ?? null,
  });
});

export default router;
