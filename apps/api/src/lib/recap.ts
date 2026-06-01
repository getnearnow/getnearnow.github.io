import redis, { keys } from './redis.js';
import { supabase } from './supabase.js';
import { sendPushToUser } from './push.js';

/**
 * Send a recap push at 21:00 IST summarizing the user's day.
 * Picks up the meet count from Redis (set on each room join, see rooms.ts).
 */
export async function broadcastDayEndRecap(): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);

  let cursor = '0';
  do {
    const [nextCursor, matched] = await redis.scan(cursor, 'MATCH', `recap:meet:*:${today}`, 'COUNT', 100);
    cursor = nextCursor;

    await Promise.allSettled(
      matched.map(async (key) => {
        const userId = key.split(':')[2];
        const count = parseInt((await redis.get(key)) ?? '0');
        if (count === 0) return;

        // Check quiet hours
        const { data: u } = await supabase
          .from('users')
          .select('quiet_hours_start, quiet_hours_end')
          .eq('id', userId)
          .single();

        if (u) {
          const hour = new Date(Date.now() + 330 * 60_000).getUTCHours();
          const inQuiet =
            u.quiet_hours_start <= u.quiet_hours_end
              ? hour >= u.quiet_hours_start && hour < u.quiet_hours_end
              : hour >= u.quiet_hours_start || hour < u.quiet_hours_end;
          if (inQuiet) return;
        }

        const subject = count === 1 ? 'one room' : `${count} rooms`;
        await sendPushToUser(userId, {
          title: `That's a wrap on today`,
          body: `You joined ${subject} on NearNow. See you tomorrow.`,
          url: '/home',
        });
      })
    );
  } while (cursor !== '0');
}
