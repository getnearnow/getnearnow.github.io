# Incident Response Playbook

## Severity ladder

| Sev | Definition | Response |
|-----|------------|----------|
| **SEV-1** | Full outage. Users cannot sign in or join rooms. | All-hands, page on-call, status page update within 10 min. |
| **SEV-2** | Major feature broken (chat down, push down, location stuck). | On-call responds within 30 min. |
| **SEV-3** | Degraded experience (slow feed, occasional 5xx). | Handled in business hours. |
| **SEV-4** | Cosmetic or low-impact bug. | Normal triage. |

## On-call rotation

Solo? You are on-call. Set Sentry alerts → Slack/Discord webhook → phone notification.

Once team grows: PagerDuty rotation, weekly handover Mondays 10:00 IST.

## First 5 minutes of any SEV-1/2

1. **Acknowledge** the alert in Sentry / pager.
2. **Open** `/admin` and `/health` to confirm scope.
3. **Post** to #incidents (Slack/Discord) — even if solo, write yourself a timeline.
4. **Status page** — flip to "investigating" within 10 min.
5. **Roll back first, debug later** if the timing matches a recent deploy.

## Common runbooks

### A. API returning 500s

```bash
railway logs --service nearnow-api --lines 200 | grep -i error
```

If recently deployed → roll back via Railway dashboard.

If Redis errors: check Redis Cloud dashboard. If pool exhausted, restart the API service.

If Supabase errors: check Supabase status page; if it's them, post incident and wait.

### B. Auth completely broken

1. Test OTP locally: `curl POST /auth/otp/send` — does it return 200?
2. Check Resend dashboard → recent sends. If 0, Resend is down or key revoked.
3. Check JWT_SECRET env var — if rotated by accident, set back from password manager. **All sessions invalidate**.

### C. Push notifications silent

1. Check VAPID keys haven't been rotated.
2. Curl `/notifications/vapid-key` — should return the public key.
3. Reproduce by re-subscribing in browser DevTools.
4. If 410-Gone rate is high, browsers expired old subs — normal, no action.

### D. Location not updating

1. Test geolocation permission in target browser (Chrome dev console: `navigator.geolocation.watchPosition`).
2. Check Redis: `redis-cli ttl user:location:<uid>` — should be ≤ 600.
3. If Redis eviction is firing, bump plan.

### E. Mass abuse / spam

1. Triage at `/admin` → reports queue.
2. Suspend offending accounts: `POST /admin/users/:id/suspend`.
3. If pattern (e.g., one IP creating many accounts): add an extra `express-rate-limit` rule on `/auth/otp/send` keyed by IP.
4. Public statement only if widespread.

### F. Data loss scare

1. **STOP** — do not delete anything.
2. Snapshot current Supabase DB: `pg_dump`.
3. Use Supabase PITR (Pro plan) to inspect history.
4. Restore to a fork project first → diff → only then overwrite prod.

### G. Geohash math off

Smoke: `curl /rooms/nearby?lat=12.93&lng=77.62` from a known device → should return rooms within 2km. If precision shifted, check that `ngeohash` version matches both web and API package.json — they must encode identically.

## Postmortem template

Within 72 hours of any SEV-1 or SEV-2:

```md
# Incident YYYY-MM-DD — <one-line summary>

## What happened
<plain English, 3-5 sentences>

## Timeline (IST)
- HH:MM — alert fired
- HH:MM — ack
- HH:MM — mitigation deployed
- HH:MM — resolved

## Root cause
<be specific, no hand-waving>

## Impact
- Users affected: N
- Duration: HH:MM
- Lost messages / data: yes/no

## What went well
## What went badly
## Action items (each with owner + date)
```

Store under `docs/postmortems/`.

## Status page

Use **statuspage.io** (free) or self-host **cstate**. URL: `status.nearnow.app`.

Components:
- API
- Web app
- Chat (Realtime)
- Push notifications
- Authentication
- Database
