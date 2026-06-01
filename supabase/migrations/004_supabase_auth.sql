-- NearNow — Phase 6: Supabase Auth integration
-- Moves user auth from our custom OTP/JWT to Supabase Auth (Email OTP, Google,
-- LinkedIn, Facebook, Apple, etc). public.users becomes a profile-extension
-- table keyed by auth.users.id.

-- -------------------------
-- Link public.users.id to auth.users.id with cascade delete
-- -------------------------
ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_pkey CASCADE,
  ALTER COLUMN id DROP DEFAULT;

ALTER TABLE public.users
  ADD CONSTRAINT users_pkey PRIMARY KEY (id),
  ADD CONSTRAINT users_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- -------------------------
-- Trigger: mirror new auth.users → public.users
-- -------------------------
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  derived_name TEXT;
  avatar TEXT;
  provider_verified TEXT;
BEGIN
  -- Best-effort name from OAuth metadata; fallback to email local-part
  derived_name := COALESCE(
    NEW.raw_user_meta_data->>'name',
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'preferred_username',
    SPLIT_PART(NEW.email, '@', 1)
  );

  avatar := NEW.raw_user_meta_data->>'avatar_url';

  -- If signing in with LinkedIn, auto-mark as linkedin-verified
  IF NEW.raw_app_meta_data->>'provider' = 'linkedin_oidc'
     OR NEW.raw_app_meta_data->>'provider' = 'linkedin' THEN
    provider_verified := 'linkedin';
  END IF;

  INSERT INTO public.users (id, email, display_name, avatar_url, verified_type)
  VALUES (NEW.id, NEW.email, derived_name, avatar, provider_verified)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- -------------------------
-- Trigger: keep email in sync if user changes it in Supabase Auth
-- -------------------------
CREATE OR REPLACE FUNCTION public.handle_auth_user_updated()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email IS DISTINCT FROM OLD.email THEN
    UPDATE public.users SET email = NEW.email WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
  AFTER UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_updated();

-- -------------------------
-- RLS — replace the deny-all policies with auth.uid()-aware ones
-- The API still uses the service role key for most writes, but RLS now
-- meaningfully protects direct client access (Realtime, future SDK calls).
-- -------------------------
DROP POLICY IF EXISTS "deny_all_users" ON public.users;
DROP POLICY IF EXISTS "deny_all_room_joins" ON public.room_joins;
DROP POLICY IF EXISTS "deny_all_blocked" ON public.blocked_users;
DROP POLICY IF EXISTS "deny_all_reports" ON public.reports;
DROP POLICY IF EXISTS "deny_all_recurring" ON public.recurring_rooms;
DROP POLICY IF EXISTS "deny_all_streaks" ON public.streaks;
DROP POLICY IF EXISTS "deny_all_saved" ON public.saved_people;

-- users: own row read/update, anyone authed can read limited public fields
CREATE POLICY "users_select_own" ON public.users
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- room_joins, blocked_users, reports, recurring_rooms, streaks, saved_people:
-- gate writes via service role only (no client INSERT/UPDATE/DELETE policy),
-- but allow the owner to read their own rows.
CREATE POLICY "room_joins_select_own" ON public.room_joins
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "blocked_select_own" ON public.blocked_users
  FOR SELECT USING (auth.uid() = blocker_id);

CREATE POLICY "reports_select_own" ON public.reports
  FOR SELECT USING (auth.uid() = reporter_id);

CREATE POLICY "recurring_select_own" ON public.recurring_rooms
  FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "streaks_select_own" ON public.streaks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "saved_select_own" ON public.saved_people
  FOR SELECT USING (auth.uid() = saver_id);
