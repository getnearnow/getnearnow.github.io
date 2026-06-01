# Monitoring & SLOs

## Service-level objectives

| SLI                            | Target  | Window | Alert when |
|--------------------------------|---------|--------|------------|
| API availability (`/health`)   | 99.5%   | 30d    | Less than 99% over 1h |
| API p95 latency (rooms feed)   | < 800ms | 30d    | > 1.5s for 5min |
| Chat message round-trip        | < 500ms | 30d    | > 1s for 5min |
| Auth OTP delivery rate         | > 98%   | 7d     | < 95% over 1h |
| Push delivery success          | > 95%   | 7d     | < 90% over 1h |
| Frontend LCP (3G)              | < 2.5s  | 30d    | > 4s p95 |
| Geohash precision              | == 7    | always | any deviation |

## Dashboards

### 1. Operational dashboard (Sentry)

Already get for free:
- API request volume by route
- Error rate (5xx) per endpoint
- Slow transactions (>1s)
- Frontend session replays on errors

### 2. Product dashboard (PostHog)

Build these insights:

| Insight | Event | Filter |
|---------|-------|--------|
| Activated rate | `location.activated` / new signups | weekly cohort |
| First-room time | time from signup → first `room.joined` | distribution |
| Show-up proxy | `chat.sent` count per joined room | by activity type |
| D1/D7/D30 retention | unique `location.activated` users | by signup cohort |
| Block rate | `user.blocked` / total room joins | by venue |
| Funnel | OTP requested → verified → onboarded → activated → joined room | each step |

### 3. Infra dashboard (Railway + Redis Cloud)

- Railway: CPU/RAM, response time, deploy frequency
- Redis Cloud: hit rate, memory pressure, eviction count, connection pool utilization
- Supabase: DB connections, slow query log, storage growth

## Health endpoints

```
GET https://api.nearnow.app/health
→ 200 { "status": "ok", "ts": "..." }
```

Wire to **UptimeRobot** or **Better Stack** (both free tiers) with 1-minute polling from Mumbai region.

## Log levels

- `error` → goes to Sentry + Railway logs
- `warn`  → Railway logs only
- `info`  → Railway logs (queryable for 7 days on Hobby plan)
- `debug` → development only

Never log: full JWT tokens, raw lat/lng, OTP codes, push subscription keys, user email except at signup.

## Capacity signals

Watch these to know when to scale:

| Signal | Threshold | Action |
|--------|-----------|--------|
| Redis memory | >60% | Bump plan to 100MB |
| Railway CPU sustained | >70% for 1h | Add a second replica |
| GEOSEARCH p95 | >100ms | Shard rooms by city |
| Daily Resend send | >1500 | Move to Resend paid ($20) |

## SLO error budget policy

If we burn >50% of monthly error budget for any SLO in the first week of the month: pause non-critical feature work, root-cause and fix.
