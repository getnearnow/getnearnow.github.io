import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../lib/supabase.js';
import redis, { keys, TTL } from '../lib/redis.js';
import { sendOtpEmail, sendWorkVerificationEmail } from '../lib/email.js';
import { authenticate, signToken, AuthRequest } from '../middleware/authenticate.js';
import { otpLimiter } from '../middleware/rateLimit.js';

const router = Router();

// --- Email OTP ---

router.post('/otp/send', otpLimiter, async (req: Request, res: Response) => {
  const schema = z.object({ email: z.string().email().toLowerCase() });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid email' }); return; }

  const { email } = parse.data;
  const otp = String(Math.floor(100000 + Math.random() * 900000));

  await redis.set(keys.otp(email), otp, 'EX', TTL.OTP_SECONDS);
  await sendOtpEmail(email, otp);

  res.json({ message: 'OTP sent' });
});

router.post('/otp/verify', async (req: Request, res: Response) => {
  const schema = z.object({
    email: z.string().email().toLowerCase(),
    otp: z.string().length(6),
    display_name: z.string().min(2).max(50).optional(),
    referral_code: z.string().length(6).optional(),
  });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid payload' }); return; }

  const { email, otp, display_name, referral_code } = parse.data;
  const stored = await redis.get(keys.otp(email));

  if (!stored || stored !== otp) {
    res.status(401).json({ error: 'Invalid or expired OTP' });
    return;
  }

  await redis.del(keys.otp(email));

  // Upsert user
  const { data: existing } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  let user = existing;

  if (!user) {
    const name = display_name ?? email.split('@')[0];
    let referred_by: string | null = null;
    if (referral_code) {
      const { data: referrer } = await supabase
        .from('users')
        .select('id')
        .eq('referral_code', referral_code.toUpperCase())
        .maybeSingle();
      if (referrer) referred_by = referrer.id;
    }
    const { data: created, error } = await supabase
      .from('users')
      .insert({ email, display_name: name, referred_by })
      .select()
      .single();
    if (error) { res.status(500).json({ error: 'Failed to create user' }); return; }
    user = created;
  } else {
    await supabase.from('users').update({ last_active: new Date().toISOString() }).eq('id', user.id);
  }

  const token = signToken({
    sub: user.id,
    email: user.email,
    display_name: user.display_name,
    verified_type: user.verified_type,
  });

  res.json({ token, user });
});

// --- LinkedIn OAuth ---

router.get('/linkedin', (req: Request, res: Response) => {
  const state = uuidv4();
  redis.set(keys.linkedinState(state), '1', 'EX', TTL.LINKEDIN_STATE_SECONDS);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: process.env.LINKEDIN_CLIENT_ID!,
    redirect_uri: process.env.LINKEDIN_CALLBACK_URL!,
    state,
    scope: 'openid profile email',
  });

  res.redirect(`https://www.linkedin.com/oauth/v2/authorization?${params}`);
});

router.get('/linkedin/callback', async (req: Request, res: Response) => {
  const { code, state } = req.query as { code?: string; state?: string };
  if (!code || !state) { res.status(400).json({ error: 'Missing OAuth params' }); return; }

  const valid = await redis.get(keys.linkedinState(state));
  if (!valid) { res.status(400).json({ error: 'Invalid OAuth state' }); return; }
  await redis.del(keys.linkedinState(state));

  // Exchange code for token
  const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: process.env.LINKEDIN_CALLBACK_URL!,
      client_id: process.env.LINKEDIN_CLIENT_ID!,
      client_secret: process.env.LINKEDIN_CLIENT_SECRET!,
    }),
  });

  if (!tokenRes.ok) { res.status(502).json({ error: 'LinkedIn token exchange failed' }); return; }
  const { access_token } = (await tokenRes.json()) as { access_token: string };

  // Get profile
  const profileRes = await fetch('https://api.linkedin.com/v2/userinfo', {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (!profileRes.ok) { res.status(502).json({ error: 'LinkedIn profile fetch failed' }); return; }

  const profile = (await profileRes.json()) as {
    sub: string; email: string; name: string; picture?: string;
  };

  const { data: existing } = await supabase
    .from('users').select('*').eq('email', profile.email).single();

  let user = existing;
  if (!user) {
    const { data: created } = await supabase
      .from('users')
      .insert({
        email: profile.email,
        display_name: profile.name,
        avatar_url: profile.picture ?? null,
        verified_type: 'linkedin',
      })
      .select().single();
    user = created;
  } else if (!user.verified_type) {
    await supabase
      .from('users')
      .update({ verified_type: 'linkedin', avatar_url: user.avatar_url ?? profile.picture ?? null })
      .eq('id', user.id);
    user = { ...user, verified_type: 'linkedin' };
  }

  const token = signToken({
    sub: user.id, email: user.email,
    display_name: user.display_name, verified_type: user.verified_type,
  });

  // Redirect to frontend with token
  res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`);
});

// --- Work Email Verification ---

router.post('/verify-work-email', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({ work_email: z.string().email() });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid email' }); return; }

  const { work_email } = parse.data;
  const domain = work_email.split('@')[1];

  const freeProviders = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'proton.me'];
  if (freeProviders.includes(domain.toLowerCase())) {
    res.status(400).json({ error: 'Please use a work or institutional email' });
    return;
  }

  const verifyToken = uuidv4();
  await redis.set(
    keys.workVerify(verifyToken),
    JSON.stringify({ userId: req.user!.sub, email: work_email, domain }),
    'EX',
    TTL.WORK_VERIFY_SECONDS
  );

  const verifyUrl = `${process.env.API_URL}/auth/verify-work-email/confirm?token=${verifyToken}`;
  await sendWorkVerificationEmail(work_email, verifyUrl, req.user!.display_name);

  res.json({ message: 'Verification email sent to ' + work_email });
});

router.get('/verify-work-email/confirm', async (req: Request, res: Response) => {
  const { token } = req.query as { token?: string };
  if (!token) { res.redirect(`${process.env.FRONTEND_URL}/profile?verified=error`); return; }

  const raw = await redis.get(keys.workVerify(token));
  if (!raw) { res.redirect(`${process.env.FRONTEND_URL}/profile?verified=expired`); return; }

  const { userId, email, domain } = JSON.parse(raw);
  await supabase
    .from('users')
    .update({ verified_type: 'work', verified_domain: domain })
    .eq('id', userId);
  await redis.del(keys.workVerify(token));

  res.redirect(`${process.env.FRONTEND_URL}/profile?verified=work&email=${encodeURIComponent(email)}`);
});

// --- Profile Update ---

router.patch('/profile', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    display_name: z.string().min(2).max(50).optional(),
    bio: z.string().max(160).optional(),
    avatar_url: z.string().url().optional(),
    interests: z.array(z.string().min(2).max(30)).max(8).optional(),
  });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid payload' }); return; }

  const { data: updated, error } = await supabase
    .from('users')
    .update(parse.data)
    .eq('id', req.user!.sub)
    .select()
    .single();

  if (error) { res.status(500).json({ error: 'Update failed' }); return; }
  res.json({ user: updated });
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const { data: user } = await supabase
    .from('users').select('*').eq('id', req.user!.sub).single();
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }
  res.json({ user });
});

export default router;
