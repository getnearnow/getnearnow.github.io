import { supabase } from './supabase.js';

/**
 * Increment a user's streak if they were active yesterday or today.
 * Resets to 1 if the gap is >1 day. Idempotent for same-day calls.
 */
export async function recordActivity(userId: string): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);

  const { data: existing } = await supabase
    .from('streaks')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (!existing) {
    await supabase
      .from('streaks')
      .insert({ user_id: userId, current_count: 1, best_count: 1, last_active_date: today });
    return;
  }

  if (existing.last_active_date === today) return; // already counted today

  const yesterday = new Date(Date.now() - 86400_000).toISOString().slice(0, 10);
  const continuing = existing.last_active_date === yesterday;
  const newCount = continuing ? existing.current_count + 1 : 1;
  const best = Math.max(existing.best_count ?? 0, newCount);

  await supabase
    .from('streaks')
    .update({
      current_count: newCount,
      best_count: best,
      last_active_date: today,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId);
}
