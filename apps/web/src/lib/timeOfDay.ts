export type TimeBand = 'morning' | 'lunch' | 'afternoon' | 'evening' | 'night';

export function getTimeBand(): TimeBand {
  const hour = new Date().getHours();
  if (hour < 11) return 'morning';
  if (hour < 14) return 'lunch';
  if (hour < 17) return 'afternoon';
  if (hour < 21) return 'evening';
  return 'night';
}

export interface EmptyStateCopy {
  emoji: string;
  title: string;
  body: string;
  suggestion: string;
}

export const EMPTY_COPY: Record<TimeBand, EmptyStateCopy> = {
  morning: {
    emoji: '☕',
    title: 'No coffee rooms nearby yet',
    body: 'Mornings are the best time to start one. Someone else has a similar plan.',
    suggestion: 'Coffee + a quick chat',
  },
  lunch: {
    emoji: '🍽️',
    title: 'No lunch rooms nearby',
    body: 'The lunch window is short — be the first to open a room.',
    suggestion: 'Lunch + sync',
  },
  afternoon: {
    emoji: '💻',
    title: 'No rooms nearby right now',
    body: 'Afternoons are slow. A coworking or quick chat room can change that.',
    suggestion: 'Coworking + focus',
  },
  evening: {
    emoji: '🌅',
    title: 'No rooms nearby',
    body: 'Evening is a great time to wind down with someone new.',
    suggestion: 'Post-work chat',
  },
  night: {
    emoji: '🌙',
    title: 'It is quiet out there',
    body: 'Most people are winding down. Try again in the morning?',
    suggestion: 'Late-night chat',
  },
};
