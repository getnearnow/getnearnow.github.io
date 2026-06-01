/**
 * Compute next IST run timestamp (in UTC) given day_of_week (0=Sun) + hour (0-23).
 */
export function computeNextRun(dayOfWeek: number, hourOfDay: number): Date {
  const istOffsetMin = 330;
  const now = new Date();
  const istNow = new Date(now.getTime() + istOffsetMin * 60_000);

  const todayDow = istNow.getUTCDay();
  const daysUntil = (dayOfWeek - todayDow + 7) % 7;

  const candidate = new Date(istNow);
  candidate.setUTCHours(hourOfDay, 0, 0, 0);
  candidate.setUTCDate(candidate.getUTCDate() + daysUntil);

  if (daysUntil === 0 && candidate.getTime() <= istNow.getTime()) {
    candidate.setUTCDate(candidate.getUTCDate() + 7);
  }

  return new Date(candidate.getTime() - istOffsetMin * 60_000);
}
