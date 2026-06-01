import { describe, it, expect } from 'vitest';
import { computeNextRun } from '../lib/schedule';

describe('computeNextRun', () => {
  it('returns a future date', () => {
    const next = computeNextRun(1, 10);
    expect(next.getTime()).toBeGreaterThan(Date.now());
  });

  it('returns a date roughly within the next week', () => {
    const next = computeNextRun(3, 14);
    const weekMs = 7 * 24 * 3600_000;
    expect(next.getTime() - Date.now()).toBeLessThan(weekMs + 60_000);
  });

  it('returns a date on the correct IST day of week', () => {
    for (let day = 0; day < 7; day++) {
      const next = computeNextRun(day, 12);
      const istUtc = new Date(next.getTime() + 330 * 60_000);
      expect(istUtc.getUTCDay()).toBe(day);
    }
  });
});
