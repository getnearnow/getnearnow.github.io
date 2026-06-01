import { Router, Response } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase.js';
import { authenticate, AuthRequest } from '../middleware/authenticate.js';

const router = Router();

function generateCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
}

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  let { data: user } = await supabase
    .from('users')
    .select('referral_code')
    .eq('id', req.user!.sub)
    .single();

  if (!user?.referral_code) {
    // Generate and persist
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateCode();
      const { error } = await supabase.from('users').update({ referral_code: code }).eq('id', req.user!.sub);
      if (!error) { user = { referral_code: code }; break; }
    }
  }

  const { count } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('referred_by', req.user!.sub);

  res.json({ code: user?.referral_code, invited_count: count ?? 0 });
});

router.post('/redeem', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({ code: z.string().length(6) });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid code' }); return; }

  const { data: existing } = await supabase
    .from('users')
    .select('referred_by')
    .eq('id', req.user!.sub)
    .single();

  if (existing?.referred_by) { res.status(400).json({ error: 'Already redeemed a code' }); return; }

  const { data: referrer } = await supabase
    .from('users')
    .select('id')
    .eq('referral_code', parse.data.code.toUpperCase())
    .maybeSingle();

  if (!referrer) { res.status(404).json({ error: 'Invalid code' }); return; }
  if (referrer.id === req.user!.sub) { res.status(400).json({ error: 'Cannot use your own code' }); return; }

  await supabase.from('users').update({ referred_by: referrer.id }).eq('id', req.user!.sub);
  res.json({ message: 'Code redeemed!' });
});

export default router;
