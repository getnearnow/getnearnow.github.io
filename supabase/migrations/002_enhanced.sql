-- NearNow — Phase 1: Discovery & Safety

-- -------------------------
-- User additions
-- -------------------------
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS interests TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS preferred_radius_km NUMERIC(4,2) DEFAULT 2.0 CHECK (preferred_radius_km BETWEEN 0.2 AND 10),
  ADD COLUMN IF NOT EXISTS quiet_hours_start SMALLINT DEFAULT 22 CHECK (quiet_hours_start BETWEEN 0 AND 23),
  ADD COLUMN IF NOT EXISTS quiet_hours_end SMALLINT DEFAULT 8 CHECK (quiet_hours_end BETWEEN 0 AND 23),
  ADD COLUMN IF NOT EXISTS onboarded BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_users_interests ON users USING GIN (interests);

-- -------------------------
-- Blocked users
-- -------------------------
CREATE TABLE IF NOT EXISTS blocked_users (
  blocker_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

CREATE INDEX IF NOT EXISTS idx_blocked_blocker ON blocked_users (blocker_id);
CREATE INDEX IF NOT EXISTS idx_blocked_blocked ON blocked_users (blocked_id);

-- -------------------------
-- Reports
-- -------------------------
CREATE TABLE IF NOT EXISTS reports (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id  UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  target_id    UUID REFERENCES users(id) ON DELETE SET NULL,
  room_id      TEXT,
  category     TEXT NOT NULL CHECK (category IN ('spam','harassment','impersonation','inappropriate','safety','other')),
  details      TEXT,
  status       TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewing','resolved','dismissed')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON reports (status);
CREATE INDEX IF NOT EXISTS idx_reports_target ON reports (target_id);
CREATE INDEX IF NOT EXISTS idx_reports_reporter ON reports (reporter_id);

ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "deny_all_blocked" ON blocked_users FOR ALL USING (false);
CREATE POLICY "deny_all_reports" ON reports FOR ALL USING (false);
