import 'dotenv/config';
import { initSentry, Sentry } from './lib/sentry.js';
initSentry(); // Must be first
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cron from 'node-cron';
import { apiLimiter } from './middleware/rateLimit.js';
import authRouter from './routes/auth.js';
import locationRouter from './routes/location.js';
import roomsRouter from './routes/rooms.js';
import notificationsRouter from './routes/notifications.js';
import usersRouter from './routes/users.js';
import reportsRouter from './routes/reports.js';
import adminRouter from './routes/admin.js';
import venuesRouter from './routes/venues.js';
import streaksRouter from './routes/streaks.js';
import savedRouter from './routes/saved.js';
import recurringRouter from './routes/recurring.js';
import { computeNextRun } from './lib/schedule.js';
import referralsRouter from './routes/referrals.js';
import { supabase } from './lib/supabase.js';
import { v4 as uuidv4 } from 'uuid';
import redis, { keys } from './lib/redis.js';
import { encode } from './lib/geohash.js';
import { broadcastMorningPulse } from './lib/push.js';
import { broadcastDayEndRecap } from './lib/recap.js';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));
app.use(express.json());
app.use(apiLimiter);

app.use('/auth', authRouter);
app.use('/location', locationRouter);
app.use('/rooms', roomsRouter);
app.use('/notifications', notificationsRouter);
app.use('/users', usersRouter);
app.use('/reports', reportsRouter);
app.use('/admin', adminRouter);
app.use('/venues', venuesRouter);
app.use('/streaks', streaksRouter);
app.use('/saved', savedRouter);
app.use('/recurring', recurringRouter);
app.use('/referrals', referralsRouter);

app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

// Sentry error handler — must come after routes
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Error]', err);
  Sentry.captureException(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Morning pulse: 09:00 IST = 03:30 UTC
cron.schedule('30 3 * * *', async () => {
  console.log('[Cron] Broadcasting morning pulse…');
  await broadcastMorningPulse();
  console.log('[Cron] Morning pulse sent');
}, { timezone: 'UTC' });

// Day-end recap: 21:00 IST = 15:30 UTC
cron.schedule('30 15 * * *', async () => {
  console.log('[Cron] Broadcasting day-end recap…');
  await broadcastDayEndRecap();
  console.log('[Cron] Day-end recap sent');
}, { timezone: 'UTC' });

// Recurring rooms: every 5 minutes, instantiate any rooms whose next_run_at has passed
cron.schedule('*/5 * * * *', async () => {
  const now = new Date().toISOString();
  const { data: due } = await supabase
    .from('recurring_rooms')
    .select('*')
    .eq('active', true)
    .lte('next_run_at', now)
    .limit(50);

  if (!due?.length) return;
  console.log(`[Cron] Instantiating ${due.length} recurring rooms`);

  for (const recurring of due) {
    const { data: owner } = await supabase
      .from('users')
      .select('display_name, verified_type')
      .eq('id', recurring.owner_id)
      .single();
    if (!owner) continue;

    const id = uuidv4();
    const geohash = encode(recurring.lat, recurring.lng);
    const expiresAt = new Date(Date.now() + recurring.ttl_minutes * 60_000);

    const roomData = {
      title: recurring.title,
      activity: recurring.activity,
      description: recurring.description ?? '',
      host_id: recurring.owner_id,
      host_name: owner.display_name,
      host_verified_type: owner.verified_type ?? '',
      lat: String(recurring.lat),
      lng: String(recurring.lng),
      geohash,
      max_capacity: String(recurring.max_capacity),
      current_count: '1',
      ttl_minutes: String(recurring.ttl_minutes),
      created_at: new Date().toISOString(),
      expires_at: expiresAt.toISOString(),
      recurring_id: recurring.id,
    };

    await redis.hset(keys.room(id), roomData);
    await redis.expire(keys.room(id), recurring.ttl_minutes * 60);
    await redis.geoadd(keys.roomsGeo, recurring.lng, recurring.lat, id);
    await redis.sadd(keys.roomMembers(id), recurring.owner_id);
    await redis.expire(keys.roomMembers(id), recurring.ttl_minutes * 60);

    await supabase
      .from('recurring_rooms')
      .update({ next_run_at: computeNextRun(recurring.day_of_week, recurring.hour_of_day).toISOString() })
      .eq('id', recurring.id);
  }
}, { timezone: 'UTC' });

app.listen(PORT, () => {
  console.log(`[API] NearNow API running on port ${PORT}`);
});

export default app;
