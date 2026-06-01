-- NearNow — Phase 2: Network Effects & Retention

-- -------------------------
-- Venues (curated places — cafes, coworking spaces, campuses)
-- -------------------------
CREATE TABLE IF NOT EXISTS venues (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  category    TEXT NOT NULL CHECK (category IN ('cafe','coworking','campus','park','library','restaurant','other')),
  lat         NUMERIC(9,6) NOT NULL,
  lng         NUMERIC(9,6) NOT NULL,
  geohash     TEXT NOT NULL,
  address     TEXT,
  city        TEXT NOT NULL DEFAULT 'Bengaluru',
  is_partner  BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_venues_geohash ON venues (geohash);
CREATE INDEX IF NOT EXISTS idx_venues_city ON venues (city);

-- -------------------------
-- Recurring rooms (schedule a weekly coffee chat, etc.)
-- -------------------------
CREATE TABLE IF NOT EXISTS recurring_rooms (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  activity        TEXT NOT NULL,
  description     TEXT,
  venue_id        UUID REFERENCES venues(id) ON DELETE SET NULL,
  lat             NUMERIC(9,6) NOT NULL,
  lng             NUMERIC(9,6) NOT NULL,
  max_capacity    SMALLINT NOT NULL DEFAULT 6,
  ttl_minutes     SMALLINT NOT NULL DEFAULT 60,
  day_of_week     SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sun
  hour_of_day     SMALLINT NOT NULL CHECK (hour_of_day BETWEEN 0 AND 23),
  timezone        TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  active          BOOLEAN NOT NULL DEFAULT TRUE,
  next_run_at     TIMESTAMPTZ NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recurring_owner ON recurring_rooms (owner_id);
CREATE INDEX IF NOT EXISTS idx_recurring_next_run ON recurring_rooms (next_run_at) WHERE active = TRUE;

-- -------------------------
-- Streaks
-- -------------------------
CREATE TABLE IF NOT EXISTS streaks (
  user_id            UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  current_count      INT NOT NULL DEFAULT 0,
  best_count         INT NOT NULL DEFAULT 0,
  last_active_date   DATE,
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -------------------------
-- Saved people (lightweight bookmarks)
-- -------------------------
CREATE TABLE IF NOT EXISTS saved_people (
  saver_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  saved_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  note       TEXT,
  saved_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (saver_id, saved_id),
  CHECK (saver_id <> saved_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_people_saver ON saved_people (saver_id);

-- -------------------------
-- Referrals
-- -------------------------
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users (referral_code);

CREATE OR REPLACE FUNCTION generate_referral_code() RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result TEXT := '';
  i INT;
BEGIN
  FOR i IN 1..6 LOOP
    result := result || substr(chars, (random() * length(chars))::INT + 1, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- RLS
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE recurring_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_people ENABLE ROW LEVEL SECURITY;

CREATE POLICY "venues_read_all" ON venues FOR SELECT USING (true);
CREATE POLICY "venues_deny_write" ON venues FOR INSERT WITH CHECK (false);
CREATE POLICY "venues_deny_update" ON venues FOR UPDATE USING (false);
CREATE POLICY "venues_deny_delete" ON venues FOR DELETE USING (false);

CREATE POLICY "deny_all_recurring" ON recurring_rooms FOR ALL USING (false);
CREATE POLICY "deny_all_streaks" ON streaks FOR ALL USING (false);
CREATE POLICY "deny_all_saved" ON saved_people FOR ALL USING (false);

-- Seed a couple of venues to bootstrap Bengaluru launch
INSERT INTO venues (name, category, lat, lng, geohash, address, is_partner) VALUES
  ('Third Wave Coffee · Koramangala', 'cafe', 12.9352, 77.6245, 'tdr1y4q', '5th Block, Koramangala, Bengaluru', true),
  ('WeWork Galaxy', 'coworking', 12.9298, 77.6271, 'tdr1y4d', 'Residency Road, Bengaluru', true),
  ('Cubbon Park', 'park', 12.9763, 77.5929, 'tdr1z9p', 'MG Road, Bengaluru', false),
  ('Manyata Tech Park · Block G', 'campus', 13.0438, 77.6207, 'tdr53rt', 'Nagavara, Bengaluru', true),
  ('DSCE Cafeteria', 'campus', 12.9116, 77.5650, 'tdr1pxx', 'Kumaraswamy Layout, Bengaluru', false)
ON CONFLICT DO NOTHING;
