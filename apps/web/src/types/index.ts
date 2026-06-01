export type ActivityType =
  | 'coffee-chat'
  | 'lunch'
  | 'study-session'
  | 'coworking'
  | 'quick-chat'
  | 'networking'
  | 'coding'
  | 'brainstorm'
  | 'other';

export const ACTIVITY_EMOJI: Record<ActivityType, string> = {
  'coffee-chat': '☕',
  lunch: '🍽️',
  'study-session': '📚',
  coworking: '💻',
  'quick-chat': '⚡',
  networking: '🤝',
  coding: '🔧',
  brainstorm: '💡',
  other: '✨',
};

export const ACTIVITY_LABEL: Record<ActivityType, string> = {
  'coffee-chat': 'Coffee Chat',
  lunch: 'Lunch',
  'study-session': 'Study Session',
  coworking: 'Coworking',
  'quick-chat': 'Quick Chat',
  networking: 'Networking',
  coding: 'Coding',
  brainstorm: 'Brainstorm',
  other: 'Other',
};

export const ACTIVITY_TYPES = Object.keys(ACTIVITY_EMOJI) as ActivityType[];

export interface User {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  verified_type: 'work' | 'student' | 'linkedin' | null;
  verified_domain: string | null;
  is_active: boolean;
  interests: string[];
  preferred_radius_km: number;
  quiet_hours_start: number;
  quiet_hours_end: number;
  onboarded: boolean;
  created_at: string;
  last_active: string;
}

export type VibeTag = 'chatty' | 'quiet' | 'focused' | 'loud-ok' | 'solo-ok' | 'beginner-friendly';

export const VIBE_TAGS: VibeTag[] = ['chatty', 'quiet', 'focused', 'loud-ok', 'solo-ok', 'beginner-friendly'];

export const VIBE_LABELS: Record<VibeTag, string> = {
  chatty: 'Chatty',
  quiet: 'Quiet',
  focused: 'Focused',
  'loud-ok': 'Loud OK',
  'solo-ok': 'Solo OK',
  'beginner-friendly': 'Beginner-friendly',
};

export interface Room {
  id: string;
  title: string;
  activity: ActivityType;
  description: string | null;
  icebreaker: string | null;
  vibe_tags: VibeTag[];
  host_id: string;
  host_name: string;
  host_verified_type: string | null;
  lat: number;
  lng: number;
  geohash: string;
  max_capacity: number;
  current_count: number;
  onway_count: number;
  ttl_minutes: number;
  created_at: string;
  expires_at: string;
  distance_km?: number;
  walk_minutes?: number;
}

export interface ChatMessage {
  id: string;
  room_id: string;
  user_id: string;
  display_name: string;
  content: string;
  created_at: string;
}

export interface Coords {
  lat: number;
  lng: number;
}
