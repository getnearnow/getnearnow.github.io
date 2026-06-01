# NearNow

**Hyperlocal. Real-time. Gone by evening.**

Find someone nearby — in the time it takes to finish a coffee. No feed. No followers. No algorithm.

## Architecture

```
apps/
  web/   → React + Vite PWA → Vercel
  api/   → Node.js + Express → Railway

Infrastructure:
  PostgreSQL  → Supabase (persistent users + analytics)
  Redis       → Redis Cloud (rooms, location, chat, push subs)
  Realtime    → Supabase Realtime (ephemeral chat broadcast)
  Email       → Resend (OTP + work verification)
  Push        → Web Push API + VAPID
```

## Quick Start

### 1. Install

```bash
npm install
```

### 2. Supabase

1. Create a project at supabase.com
2. Run `supabase/migrations/001_init.sql` in the SQL editor
3. Copy your project URL + anon key + service role key

### 3. API environment

```bash
cp apps/api/.env.example apps/api/.env
```

Fill in:
- `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`
- `REDIS_URL` (Redis Cloud free tier works)
- `JWT_SECRET` (any 32+ char random string)
- `RESEND_API_KEY` (resend.com free tier)
- `LINKEDIN_CLIENT_ID` + `LINKEDIN_CLIENT_SECRET` (LinkedIn Developer App)
- `VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY` — generate with:
  ```bash
  npx web-push generate-vapid-keys
  ```

### 4. Web environment

```bash
cp apps/web/.env.example apps/web/.env.local
```

Fill in Supabase URL + anon key + API URL.

### 5. Run

```bash
# In two terminals:
npm run dev:api
npm run dev:web
```

## Deploy

### API → Railway

1. Connect GitHub repo to Railway
2. Set root directory to `apps/api`
3. Add all env vars from `.env.example`
4. Railway auto-detects `railway.toml`

### Web → Vercel

```bash
cd apps/web
vercel --prod
```

Set env vars in Vercel dashboard. Update `VITE_API_URL` to your Railway URL.

## Key design decisions

| Concern | Decision |
|---|---|
| Rooms | Redis HASH + TTL — ephemeral by nature, no DB cleanup needed |
| Location | Client-side geohash (precision 7, ~153m) — raw GPS never stored |
| Chat | Supabase Realtime broadcast + Redis list (last 50 msgs) |
| Auth | Email OTP + LinkedIn OAuth — no passwords |
| Push | VAPID Web Push — morning pulse at 9 AM IST |
| Privacy | Location deleted on sign-out; DPDP Act 2023 compliant |

## What NearNow deliberately has no

- Persistent DMs
- Public feed or profiles
- User ratings or reviews
- Algorithmic ranking
- Background location tracking
- Stories, reels, or any content format
