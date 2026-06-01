# NearNow API Reference

Base URL: `https://api.nearnow.app`
Auth: `Authorization: Bearer <jwt>` unless noted.

All bodies are JSON. All timestamps are ISO 8601 UTC.

## Auth

### POST `/auth/otp/send`
Public. Rate-limited (5/hr).
```json
Request:  { "email": "you@company.com" }
Response: { "message": "OTP sent" }
```

### POST `/auth/otp/verify`
Public.
```json
Request:  { "email": "...", "otp": "123456", "display_name": "?", "referral_code": "?" }
Response: { "token": "...", "user": { /* User */ } }
```

### GET `/auth/linkedin`
Public. Redirects to LinkedIn OAuth.

### GET `/auth/linkedin/callback`
Public. Returns redirect to `${FRONTEND_URL}/auth/callback?token=...`.

### POST `/auth/verify-work-email`
Auth required.
```json
Request:  { "work_email": "you@bigco.com" }
Response: { "message": "Verification email sent" }
```

### GET `/auth/me`
Auth required. Returns current user object.

### PATCH `/auth/profile`
Auth required.
```json
Request: { "display_name": "?", "bio": "?", "avatar_url": "?", "interests": ["?"] }
```

## Location

### PUT `/location`
Auth. Updates user's geohash (10-min TTL in Redis).
```json
Request:  { "lat": 12.97, "lng": 77.59 }
Response: { "geohash": "tdr1z9p" }
```

### DELETE `/location`
Auth. Clears location, marks user inactive.

### GET `/location/me`
Auth. Returns active state + last update.

## Rooms

### POST `/rooms`
Auth. Rate-limited (10/hr).
```json
Request: {
  "title": "string (3-80)",
  "activity": "coffee-chat|lunch|study-session|coworking|quick-chat|networking|coding|brainstorm|other",
  "description": "?",
  "lat": 12.97, "lng": 77.59,
  "max_capacity": 6,
  "ttl_minutes": 60
}
Response: { "room": { /* Room */ } }
```

### GET `/rooms/nearby?lat=&lng=&radius_km=2&activity=?`
Auth. Returns rooms within radius, blocked-user-filtered, sorted by distance.

### GET `/rooms/:id`
Auth. Room detail + membership status.

### POST `/rooms/:id/join`
Auth. 409 if full, 403 if blocked.

### DELETE `/rooms/:id/leave`
Auth. Auto-deletes the room if the host leaves while alone.

### DELETE `/rooms/:id`
Auth. Owner-only hard delete.

### GET `/rooms/:id/chat`
Auth. Member-only. Last 50 messages from Redis.

### POST `/rooms/:id/chat`
Auth. Member-only. Persists + broadcasts via Supabase Realtime.
```json
Request: { "content": "string (1-500)" }
```

## Users

### GET `/users/:id`
Auth. Public profile (no email). Hides users who blocked you.

### POST `/users/block`
Auth.
```json
Request: { "user_id": "uuid", "reason": "?" }
```

### DELETE `/users/block/:id`
Auth.

### GET `/users/blocked/list`
Auth. Your blocklist.

### PATCH `/users/settings`
Auth.
```json
Request: {
  "interests": ["?"],
  "preferred_radius_km": 2.0,
  "quiet_hours_start": 22,
  "quiet_hours_end": 8,
  "onboarded": true
}
```

### DELETE `/users/me`
Auth. Soft-deletes account (anonymizes PII, clears Redis state).

### GET `/users/me/export`
Auth. DPDP-compliant JSON dump of all your data.

## Notifications

### GET `/notifications/vapid-key`
Public. Returns server's VAPID public key.

### POST `/notifications/subscribe`
Auth. Stores Web Push subscription JSON.

### DELETE `/notifications/subscribe`
Auth.

## Reports

### POST `/reports`
Auth.
```json
Request: {
  "target_id": "?", "room_id": "?",
  "category": "spam|harassment|impersonation|inappropriate|safety|other",
  "details": "?"
}
```

## Venues

### GET `/venues/nearby?lat=&lng=&radius_km=3`
Auth. Returns curated venues (cafes, coworking, campuses) nearby.

### GET `/venues/:id`
Auth.

## Streaks

### GET `/streaks/me`
Auth. `{ current_count, best_count, last_active_date }`

## Saved People

### POST `/saved`
Auth. `{ user_id, note? }`

### DELETE `/saved/:id`
Auth.

### GET `/saved`
Auth. Your saved-people list.

## Recurring Rooms

### POST `/recurring`
Auth. Schedules a weekly room instantiation.
```json
Request: {
  "title": "string", "activity": "...",
  "lat": 12.97, "lng": 77.59,
  "day_of_week": 0-6, "hour_of_day": 0-23,
  "ttl_minutes": 60, "max_capacity": 6,
  "venue_id": "?"
}
```

### GET `/recurring/mine` · PATCH `/recurring/:id` · DELETE `/recurring/:id`

## Referrals

### GET `/referrals/me`
Auth. Returns your code + total invitations.

### POST `/referrals/redeem`
Auth. `{ "code": "ABC123" }`

## Admin

All admin routes require the JWT subject to be listed in `ADMIN_USER_IDS` env var.

| Route | Purpose |
|-------|---------|
| GET /admin/stats | Total / active users + open reports count |
| GET /admin/reports?status=open | Triage queue |
| PATCH /admin/reports/:id | `{ "status": "reviewing|resolved|dismissed" }` |
| GET /admin/users/:id | User + report history |
| POST /admin/users/:id/suspend | Soft-delete a user |

## Error response shape

```json
{ "error": "Human-readable message", "details": [optional zod issues] }
```

## Rate limits

| Endpoint | Limit |
|----------|-------|
| `/auth/otp/send` | 5 / hour / IP |
| `/rooms` POST | 10 / hour / user |
| All other authenticated | 300 / 15 min / user |
