import webpush from 'web-push';
import redis, { keys } from './redis.js';

webpush.setVapidDetails(
  'mailto:hello@nearnow.app',
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
);

export { webpush };

export async function sendPushToUser(
  userId: string,
  payload: { title: string; body: string; url?: string }
): Promise<void> {
  const raw = await redis.get(keys.pushSub(userId));
  if (!raw) return;

  try {
    const subscription = JSON.parse(raw);
    await webpush.sendNotification(
      subscription,
      JSON.stringify({ ...payload, icon: '/icons/pwa-192.png' })
    );
  } catch (err: unknown) {
    const isGone = (err as { statusCode?: number }).statusCode === 410;
    if (isGone) await redis.del(keys.pushSub(userId));
  }
}

export async function broadcastMorningPulse(): Promise<void> {
  // Scan all push:sub:* keys and notify each subscriber
  let cursor = '0';
  const pattern = 'push:sub:*';

  do {
    const [nextCursor, matched] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
    cursor = nextCursor;

    await Promise.allSettled(
      matched.map((key) => {
        const userId = key.replace('push:sub:', '');
        return sendPushToUser(userId, {
          title: '🌅 Good morning from NearNow',
          body: "What's on your agenda today? Find someone nearby.",
          url: '/',
        });
      })
    );
  } while (cursor !== '0');
}
