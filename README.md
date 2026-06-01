<p align="center">
  <img src=".github/assets/banner.svg" alt="NearNow — hyperlocal real-time networking" width="100%" />
</p>

<p align="center">
  <b>Find someone nearby, before the coffee goes cold.</b><br/>
  Hyperlocal · real-time · gone by evening. No feed. No followers. No algorithm.
</p>

<p align="center">
  <a href="https://saqlainap.github.io/NearNow/"><img alt="Live demo" src="https://img.shields.io/badge/live-demo-4ade80?style=flat-square&logo=github"></a>
  <img alt="PWA" src="https://img.shields.io/badge/PWA-installable-4ade80?style=flat-square">
  <img alt="React" src="https://img.shields.io/badge/React-18-1f2937?style=flat-square&logo=react">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-1f2937?style=flat-square&logo=typescript">
  <img alt="Node" src="https://img.shields.io/badge/Node-20-1f2937?style=flat-square&logo=nodedotjs">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-1f2937?style=flat-square">
</p>

---

## What is NearNow?

Every other app tries to keep you scrolling. **NearNow exists to get you off the screen** — into a chair across from someone interesting who is *near you, right now*.

You go **Active**, see real time-boxed "rooms" within walking distance (a coffee chat, a lunch, a study session), walk over, meet, and the whole thing dissolves by evening. There are **no DMs, no profiles to browse, no infinite feed, and no algorithmic ranking** — by design. The room is the only unit of discovery.

> **Try it live:** [saqlainap.github.io/NearNow](https://saqlainap.github.io/NearNow/) — the landing, the gated investor **/pitch**, and a fully self-contained **/demo** walkthrough all run statically.

---

## How it works

<p align="center">
  <img src=".github/assets/how-it-works.svg" alt="Go active, find a room, meet in person" width="100%" />
</p>

1. **Go active** — one tap shares a ~150 m geohash (never raw GPS, never in the background). Until you do this, nobody can see you.
2. **Find a room** — real rooms nearby, ranked by proximity, each with a vibe tag, an icebreaker, walking-time, and an "on the way" count.
3. **Meet, fast** — join, coordinate in an ephemeral chat, tap *"I'm on my way"*, show up. The room expires (15 min–3 hr) and the chat is deleted with it.

---

## System architecture

```mermaid
flowchart TB
  subgraph Client["📱 Client — React + Vite PWA · Vercel / GitHub Pages"]
    UI["UI — landing · rooms · chat · profile · /pitch · /demo"]
    Geo["Geolocation → geohash (precision 7, ~150m)"]
    SW["Service Worker — Web Push"]
  end

  subgraph API["⚙️ API — Node + Express · Railway"]
    Auth["Auth — Email OTP / JWT · LinkedIn OAuth"]
    Loc["Location"]
    Rooms["Rooms — proximity + lifecycle"]
    Notif["Notifications"]
    Cron["Cron — morning pulse · day-end recap · recurring rooms"]
  end

  subgraph Data["🗄️ Data layer"]
    Redis[("Redis — ephemeral: rooms, geo index, location, chat, push subs")]
    PG[("Supabase Postgres — users, room_joins, reports, venues, streaks")]
    RT["Supabase Realtime — chat broadcast"]
  end

  Email["Resend — OTP + verification email"]
  Push["Web Push — VAPID"]

  UI -->|"REST"| API
  Geo --> Loc
  UI <-->|"WebSocket"| RT
  SW <-->|"push"| Push

  Auth --> PG
  Auth --> Email
  Loc --> Redis
  Rooms --> Redis
  Rooms --> PG
  Notif --> Push
  Cron --> Redis
  Cron --> Push
```

**Why this shape**

| Concern | Decision |
|---|---|
| Rooms / location / chat | **Redis with TTLs** — ephemerality is enforced by the datastore, not by cleanup jobs |
| Proximity search | Redis **GEO** index (`GEOADD` / `GEOSEARCH`) — O(N + log M) |
| Durable data | **Supabase Postgres** — only what must survive (accounts, analytics, reports, safety) |
| Realtime chat | **Supabase Realtime** broadcast + a 50-message Redis buffer |
| Privacy | Geohashing happens **client-side**; raw coordinates never reach the server |

---

## The discovery flow (what happens after you go Active)

```mermaid
sequenceDiagram
    actor U as You
    participant App as PWA
    participant API
    participant R as Redis
    actor O as Nearby user

    U->>App: Toggle "Active"
    App->>API: PUT /location {lat,lng}
    API->>R: store geohash · 10-min TTL
    Note over U,O: You are NOT in any list yet.<br/>Location is a key, not a profile.

    U->>App: Create room ☕ (vibe + icebreaker)
    App->>API: POST /rooms
    API->>R: HSET room (TTL) + GEOADD rooms:geo

    O->>API: GET /rooms/nearby (2km)
    API->>R: GEOSEARCH
    API-->>O: [your room] — walk time, vibe, on-the-way count

    O->>API: POST /rooms/:id/join
    API-->>U: 🔔 push "Priya joined your room"
    O->>API: POST /rooms/:id/onway
    API-->>U: 🔔 push "Priya is on the way"

    Note over U,O: ☕ Meet IRL — room expires, chat is deleted
```

---

## Data lifecycle — everything is designed to disappear

```mermaid
flowchart LR
    A["Go Active"] -->|"geohash · TTL 10m"| B["Discoverable"]
    B -->|"create / join"| C["In a room · TTL 15m–3h"]
    C -->|"timer ends"| D["Room + chat deleted"]
    D -->|"evening recap push"| E["Inactive"]
    E -->|"9am morning pulse"| A
```

| Data | Store | Lifetime |
|---|---|---|
| Location (geohash) | Redis | 10 min sliding |
| Room + members + chat | Redis | 15 min – 3 hr (room TTL) |
| OTP code | Redis | 5 min |
| Account, interests, verification | Postgres | until you delete it |
| Room-join analytics, reports | Postgres | retained for safety |

---

## Features

| Area | What's built |
|---|---|
| **Auth** | Email OTP · LinkedIn OAuth · work/student email verification · JWT *(Supabase Auth migration in progress)* |
| **Discovery** | Hyperlocal feed · proximity sort · activity filters · venue search · walking-time badges |
| **Rooms** | Create with vibe tags + icebreaker · capacity & TTL · anti-fragmentation nudge · "on the way" status |
| **Chat** | Ephemeral, Supabase Realtime · quick-reply chips · 50-msg buffer, gone with the room |
| **Safety** | Verified badges · block · report · admin moderation queue · public-place-only ethos |
| **Retention** | Streaks · recurring rooms · saved people · referrals · morning pulse · day-end recap |
| **Privacy** | Client-side geohashing · DPDP-compliant export & delete · zero ad tracking |
| **Platform** | Installable PWA · Web Push · offline shell · code-split routes · SEO + OG tags |
| **Showcase** | Cinematic landing + 3D globe · gated **/pitch** deck · self-contained **/demo** |

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 18 · Vite · TypeScript · Tailwind · Zustand · TanStack Query · React Router |
| Backend | Node 20 · Express · TypeScript · Zod |
| Data | Supabase (Postgres + Realtime) · Redis (ioredis) |
| Messaging | Resend (email) · Web Push (VAPID) |
| Observability | Sentry · PostHog (consent-gated) |
| Hosting | Vercel / GitHub Pages (web) · Railway (API) |
| Quality | Vitest · Playwright · GitHub Actions CI |

---

## Monorepo layout

```
NearNow/
├── apps/
│   ├── web/                 React + Vite PWA  →  Vercel / GitHub Pages
│   │   └── src/{pages,components,hooks,store,lib}
│   └── api/                 Node + Express    →  Railway
│       └── src/{routes,lib,middleware}
├── supabase/migrations/     001 init → 004 Supabase-auth
├── docs/                    DEPLOYMENT · MONITORING · INCIDENT_RESPONSE · LAUNCH_PLAN · API_REFERENCE · SECURITY
└── .github/{workflows,assets}
```

---

## Quick start

```bash
npm install

# environment
cp apps/api/.env.example apps/api/.env          # fill Supabase, Redis, Resend, VAPID, JWT
cp apps/web/.env.example apps/web/.env.local

# run (two terminals)
npm run dev:api      # http://localhost:3000
npm run dev:web      # http://localhost:5173
```

**What you need (all have free tiers):** a Supabase project (run the 4 SQL migrations), a Redis Cloud database, a Resend key, and VAPID keys (`npx web-push generate-vapid-keys`). Full walkthrough in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

```bash
npm run typecheck            # both workspaces
npm run test --workspace=apps/api
npm run test --workspace=apps/web
```

---

## Deploy

- **Web → Vercel:** `cd apps/web && vercel --prod` (set `VITE_*` vars).
- **Web → GitHub Pages:** pushed to `main` triggers `.github/workflows/pages.yml` → builds with base `/NearNow/`, adds a SPA `404.html`, deploys via `actions/deploy-pages`.
- **API → Railway:** connect repo, root `apps/api`, add env vars; `railway.toml` handles the rest.

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the full runbook, DNS, and cost ceiling.

---

## Roadmap

- ✅ MVP+ — auth, rooms, ephemeral chat, push, safety, retention loops
- ✅ Landing + cinematic 3D globe, gated `/pitch`, self-contained `/demo`
- 🚧 Supabase Auth (email + Google/LinkedIn/Facebook/Apple) — migration `004` written
- ⏭️ Trust tier (ID verification, vouching), venue & coworking partnerships
- ⏭️ Smart silent ranking, multi-city geo-sharding, Capacitor native shell

---

## What NearNow deliberately has none of

No persistent DMs · no public profiles · no infinite feed · no algorithmic ranking · no background tracking · no followers or likes · no stories · **no ads, ever.**

We're not trying to replace your social life. We're trying to get you out of your apartment for thirty minutes, with someone worth meeting.

---

<p align="center">
  <sub>Built in Bengaluru · MIT licensed · <a href="https://saqlainap.github.io/NearNow/">live demo</a></sub>
</p>
