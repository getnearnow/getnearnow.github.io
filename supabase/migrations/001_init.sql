-- NearNow — Initial Schema
-- PostgreSQL / Supabase

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -------------------------
-- Users (persistent)
-- -------------------------
CREATE TABLE users (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email          TEXT UNIQUE NOT NULL,
  display_name   TEXT NOT NULL,
  avatar_url     TEXT,
  bio            TEXT,
  verified_type  TEXT CHECK (verified_type IN ('work', 'student', 'linkedin')),
  verified_domain TEXT,
  is_active      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users (email);

-- -------------------------
-- Room joins (analytics only; rooms live in Redis)
-- -------------------------
CREATE TABLE room_joins (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id    TEXT NOT NULL,
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  left_at    TIMESTAMPTZ
);

CREATE INDEX idx_room_joins_room ON room_joins (room_id);
CREATE INDEX idx_room_joins_user ON room_joins (user_id);

-- -------------------------
-- Row Level Security
-- (API uses service role key — RLS is a safety net for direct client access)
-- -------------------------
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_joins ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS; deny all for anon/authenticated to force API usage
CREATE POLICY "deny_all_users" ON users FOR ALL USING (false);
CREATE POLICY "deny_all_room_joins" ON room_joins FOR ALL USING (false);
