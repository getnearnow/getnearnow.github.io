import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  retryStrategy: (times) => Math.min(times * 100, 3000),
});

redis.on('error', (err) => console.error('[Redis] error:', err.message));
redis.on('connect', () => console.log('[Redis] connected'));

export default redis;

// Key namespaces
export const keys = {
  otp: (email: string) => `otp:${email}`,
  linkedinState: (state: string) => `linkedin:state:${state}`,
  workVerify: (token: string) => `work:verify:${token}`,
  userLocation: (userId: string) => `user:location:${userId}`,
  room: (roomId: string) => `room:${roomId}`,
  roomMembers: (roomId: string) => `room:members:${roomId}`,
  roomOnway: (roomId: string) => `room:onway:${roomId}`,
  chatHistory: (roomId: string) => `chat:history:${roomId}`,
  pushSub: (userId: string) => `push:sub:${userId}`,
  dayMeetCount: (userId: string, date: string) => `recap:meet:${userId}:${date}`,
  roomsGeo: 'rooms:geo',
};

export const TTL = {
  OTP_SECONDS: 300,           // 5 min
  LINKEDIN_STATE_SECONDS: 600, // 10 min
  WORK_VERIFY_SECONDS: 86400,  // 24 hr
  USER_LOCATION_SECONDS: 600,  // 10 min
  CHAT_MAX_MESSAGES: 50,
};
