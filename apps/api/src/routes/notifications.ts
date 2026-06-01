import { Router, Response } from 'express';
import { z } from 'zod';
import redis, { keys } from '../lib/redis.js';
import { authenticate, AuthRequest } from '../middleware/authenticate.js';

const router = Router();

router.post('/subscribe', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    endpoint: z.string().url(),
    keys: z.object({
      p256dh: z.string(),
      auth: z.string(),
    }),
  });
  const parse = schema.safeParse(req.body);
  if (!parse.success) { res.status(400).json({ error: 'Invalid subscription' }); return; }

  await redis.set(keys.pushSub(req.user!.sub), JSON.stringify(parse.data));
  res.json({ message: 'Subscribed to push notifications' });
});

router.delete('/subscribe', authenticate, async (req: AuthRequest, res: Response) => {
  await redis.del(keys.pushSub(req.user!.sub));
  res.json({ message: 'Unsubscribed' });
});

router.get('/vapid-key', (_req, res: Response) => {
  res.json({ publicKey: process.env.VAPID_PUBLIC_KEY });
});

export default router;
