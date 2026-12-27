-- ============================================================================
-- Falo.io: Direct Admin Access & Owner-Managed Admin Permissions for Supabase
-- ============================================================================
-- Run this script ONCE (or re-run anytime to update) in:
--   Supabase Dashboard -> SQL Editor (as postgres)
--
-- Security Model:
--   - Permanent Owner: @Jorgen (#00000001 / endergaming453@gmail.com)
--   - ONLY the Owner can add or remove entries in public.admin_access_list.
--   - Delegated admins (added by Email, #User ID, or Account UUID) can access
--     the Admin Console & Supabase Account Manager, but CANNOT add or remove
--     who has admin access.
--   - Guests and non-whitelisted accounts are rejected inside Postgres and
--     blocked from opening the Admin Console.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.admin_access_list (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type text NOT NULL CHECK (target_type IN ('email', 'account_id', 'user_uuid')),
  target_value text NOT NULL,
  note text NOT NULL DEFAULT '',
  added_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (target_type, target_value)
);

ALTER TABLE public.admin_access_list ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.admin_access_list FROM PUBLIC, anon, authenticated;


CREATE OR REPLACE FUNCTION public._normalize_falo_account_id(raw_val text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public, pg_temp
AS $$
DECLARE
  digits text;
  n bigint;
BEGIN
  IF raw_val IS NULL THEN
    RETURN NULL;
  END IF;
  digits := REGEXP_REPLACE(TRIM(raw_val), '^#', '');
  IF digits !~ '^\d{1,12}$' THEN
    RETURN NULL;
  END IF;
  n := digits::bigint;
  IF n <= 0 THEN
    RETURN NULL;
  END IF;
  RETURN LPAD(n::text, 8, '0');
END;
$$;

REVOKE ALL ON FUNCTION public._normalize_falo_account_id(text) FROM PUBLIC, anon, authenticated;


CREATE OR REPLACE FUNCTION public._get_user_display_id(p_user_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  raw_id text;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT COALESCE(
    to_jsonb(ps)->>'display_id',
    to_jsonb(ps)->>'account_number',
    to_jsonb(ps)->>'player_number',
    to_jsonb(ps)->>'seq_id'
  )
  INTO raw_id
  FROM public.player_saves ps
  WHERE ps.user_id = p_user_id
  LIMIT 1;

  RETURN public._normalize_falo_account_id(raw_id);
END;
$$;

REVOKE ALL ON FUNCTION public._get_user_display_id(uuid) FROM PUBLIC, anon, authenticated;


CREATE OR REPLACE FUNCTION public._is_falo_owner(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_email text;
  v_display_id text;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN false;
  END IF;

  SELECT LOWER(TRIM(u.email))
  INTO v_email
  FROM auth.users u
  WHERE u.id = p_user_id
    AND u.email_confirmed_at IS NOT NULL;

  IF v_email IS NULL THEN
    RETURN false;
  END IF;

  IF v_email = 'endergaming453@gmail.com' THEN
    RETURN true;
  END IF;

  v_display_id := public._get_user_display_id(p_user_id);
  IF v_display_id = '00000001' THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

REVOKE ALL ON FUNCTION public._is_falo_owner(uuid) FROM PUBLIC, anon, authenticated;


CREATE OR REPLACE FUNCTION public._assert_falo_owner()
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  caller_id uuid;
BEGIN
  caller_id := auth.uid();
  IF caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  IF NOT public._is_falo_owner(caller_id) THEN
    RAISE EXCEPTION 'Only Owner @Jorgen (#00000001) can manage Admin Panel access.' USING ERRCODE = '42501';
  END IF;

  RETURN caller_id;
END;
$$;

REVOKE ALL ON FUNCTION public._assert_falo_owner() FROM PUBLIC, anon, authenticated;


CREATE OR REPLACE FUNCTION public._is_falo_admin(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_email text;
  v_display_id text;
  v_allowed boolean := false;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN false;
  END IF;

  IF public._is_falo_owner(p_user_id) THEN
    RETURN true;
  END IF;

  SELECT LOWER(TRIM(u.email))
  INTO v_email
  FROM auth.users u
  WHERE u.id = p_user_id
    AND u.email_confirmed_at IS NOT NULL;

  IF v_email IS NULL THEN
    RETURN false;
  END IF;

  v_display_id := public._get_user_display_id(p_user_id);

  SELECT EXISTS(
    SELECT 1
    FROM public.admin_access_list a
    WHERE (a.target_type = 'email' AND a.target_value = v_email)
       OR (a.target_type = 'user_uuid' AND a.target_value = LOWER(p_user_id::text))
       OR (a.target_type = 'account_id' AND v_display_id IS NOT NULL AND a.target_value = v_display_id)
  ) INTO v_allowed;

  RETURN v_allowed;
END;
$$;

REVOKE ALL ON FUNCTION public._is_falo_admin(uuid) FROM PUBLIC, anon, authenticated;


CREATE OR REPLACE FUNCTION public._assert_falo_admin()
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  caller_id uuid;
BEGIN
  caller_id := auth.uid();
  IF caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  IF NOT public._is_falo_admin(caller_id) THEN
    RAISE EXCEPTION 'Authorized admin account required.' USING ERRCODE = '42501';
  END IF;

  RETURN caller_id;
END;
$$;

REVOKE ALL ON FUNCTION public._assert_falo_admin() FROM PUBLIC, anon, authenticated;


-- ============================================================================
-- Self Admin Status Check (Caller can ONLY inspect their own access)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.check_my_admin_access()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  caller_id uuid := auth.uid();
  v_email text := '';
  v_display_id text := NULL;
  v_is_owner boolean := false;
  v_is_admin boolean := false;
BEGIN
  IF caller_id IS NULL THEN
    RETURN jsonb_build_object(
      'is_admin', false,
      'is_owner', false,
      'display_id', NULL,
      'email', ''
    );
  END IF;

  SELECT COALESCE(LOWER(TRIM(u.email)), '')
  INTO v_email
  FROM auth.users u
  WHERE u.id = caller_id;

  v_display_id := public._get_user_display_id(caller_id);
  v_is_owner := public._is_falo_owner(caller_id);
  v_is_admin := v_is_owner OR public._is_falo_admin(caller_id);

  RETURN jsonb_build_object(
    'is_admin', v_is_admin,
    'is_owner', v_is_owner,
    'display_id', v_display_id,
    'email', v_email
  );
END;
$$;

REVOKE ALL ON FUNCTION public.check_my_admin_access() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_my_admin_access() TO authenticated;


-- ============================================================================
-- Owner-Only Admin Access Management RPCs (ONLY @Jorgen #00000001)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.owner_list_admin_access()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  entries_json jsonb := '[]'::jsonb;
BEGIN
  PERFORM public._assert_falo_owner();

  WITH accounts AS (
    SELECT
      u.id AS user_id,
      LOWER(TRIM(COALESCE(u.email, ''))) AS email,
      COALESCE(ps.save_data->>'profileUsername', '') AS username,
      COALESCE(ps.save_data->>'playerName', 'Player') AS nickname,
      public._normalize_falo_account_id(
        COALESCE(
          to_jsonb(ps)->>'display_id',
          to_jsonb(ps)->>'account_number',
          to_jsonb(ps)->>'player_number',
          to_jsonb(ps)->>'seq_id'
        )
      ) AS display_id
    FROM auth.users u
    LEFT JOIN public.player_saves ps ON ps.user_id = u.id
  ),
  enriched AS (
    SELECT
      a.id,
      a.target_type,
      a.target_value,
      a.note,
      a.created_at,
      m.user_id AS matched_user_id,
      m.email AS matched_email,
      m.username AS matched_username,
      m.nickname AS matched_nickname,
      m.display_id AS matched_display_id
    FROM public.admin_access_list a
    LEFT JOIN LATERAL (
      SELECT ac.*
      FROM accounts ac
      WHERE (a.target_type = 'email' AND ac.email = a.target_value)
         OR (a.target_type = 'user_uuid' AND LOWER(ac.user_id::text) = a.target_value)
         OR (a.target_type = 'account_id' AND ac.display_id = a.target_value)
      LIMIT 1
    ) m ON true
    ORDER BY a.created_at DESC
  )
  SELECT COALESCE(
    jsonb_agg(to_jsonb(enriched) ORDER BY enriched.created_at DESC),
    '[]'::jsonb
  )
  INTO entries_json
  FROM enriched;

  RETURN jsonb_build_object(
    'owner', jsonb_build_object(
      'handle', '@Jorgen',
      'account_id', '00000001',
      'email', 'endergaming453@gmail.com'
    ),
    'entries', entries_json
  );
END;
$$;

REVOKE ALL ON FUNCTION public.owner_list_admin_access() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_list_admin_access() TO authenticated;


CREATE OR REPLACE FUNCTION public.owner_add_admin_access(
  identifier text,
  access_note text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  caller_id uuid;
  raw_id text := TRIM(COALESCE(identifier, ''));
  clean_note text := LEFT(TRIM(REGEXP_REPLACE(COALESCE(access_note, ''), E'[\\r\\n\\t\\x00-\\x1F\\x7F]+', ' ', 'g')), 80);
  v_type text;
  v_val text;
  v_norm_acct text;
BEGIN
  caller_id := public._assert_falo_owner();

  IF raw_id = '' OR LENGTH(raw_id) > 254 THEN
    RAISE EXCEPTION 'Enter a valid Email, #User ID (e.g. #00000002), or Account UUID.' USING ERRCODE = '22023';
  END IF;

  IF raw_id ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$' THEN
    v_type := 'email';
    v_val := LOWER(raw_id);
  ELSIF raw_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    v_type := 'user_uuid';
    v_val := LOWER(raw_id);
  ELSE
    v_norm_acct := public._normalize_falo_account_id(raw_id);
    IF v_norm_acct IS NULL THEN
      RAISE EXCEPTION 'Enter a valid Email, #User ID (e.g. #00000002), or Account UUID.' USING ERRCODE = '22023';
    END IF;
    v_type := 'account_id';
    v_val := v_norm_acct;
  END IF;

  IF (v_type = 'email' AND v_val = 'endergaming453@gmail.com')
     OR (v_type = 'account_id' AND v_val = '00000001') THEN
    RAISE EXCEPTION 'Owner @Jorgen (#00000001) already has permanent access.' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.admin_access_list (target_type, target_value, note, added_by)
  VALUES (v_type, v_val, clean_note, caller_id)
  ON CONFLICT (target_type, target_value)
  DO UPDATE SET note = CASE WHEN EXCLUDED.note <> '' THEN EXCLUDED.note ELSE public.admin_access_list.note END;

  RETURN public.owner_list_admin_access();
END;
$$;

REVOKE ALL ON FUNCTION public.owner_add_admin_access(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_add_admin_access(text, text) TO authenticated;


CREATE OR REPLACE FUNCTION public.owner_remove_admin_access(entry_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
BEGIN
  PERFORM public._assert_falo_owner();

  IF entry_id IS NULL THEN
    RAISE EXCEPTION 'Entry ID is required.' USING ERRCODE = '22023';
  END IF;

  DELETE FROM public.admin_access_list WHERE id = entry_id;

  RETURN public.owner_list_admin_access();
END;
$$;

REVOKE ALL ON FUNCTION public.owner_remove_admin_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_remove_admin_access(uuid) TO authenticated;


-- ============================================================================
-- Admin Account Management RPCs (Accessible to Owner + Owner-Added Admins)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.admin_list_accounts(
  search_query text DEFAULT '',
  page_limit integer DEFAULT 50,
  page_offset integer DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  q text := LOWER(TRIM(COALESCE(search_query, '')));
  lim integer := GREATEST(1, LEAST(100, COALESCE(page_limit, 50)));
  off integer := GREATEST(0, COALESCE(page_offset, 0));
  total_count integer := 0;
  items jsonb := '[]'::jsonb;
BEGIN
  PERFORM public._assert_falo_admin();

  WITH rows AS (
    SELECT
      u.id AS user_id,
      COALESCE(u.email, '') AS email,
      u.email_confirmed_at,
      u.created_at,
      u.last_sign_in_at,
      COALESCE(u.raw_user_meta_data->>'display_name', u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', '') AS auth_display_name,
      (ps.user_id IS NOT NULL) AS has_save,
      to_jsonb(ps) AS row_json,
      COALESCE(ps.save_data, '{}'::jsonb) AS sd
    FROM auth.users u
    LEFT JOIN public.player_saves ps ON ps.user_id = u.id
  ),
  shaped AS (
    SELECT
      r.user_id,
      r.email,
      r.email_confirmed_at,
      r.created_at,
      r.last_sign_in_at,
      r.auth_display_name,
      r.has_save,
      COALESCE(r.row_json->>'display_id', r.row_json->>'account_number', r.row_json->>'player_number', r.row_json->>'seq_id') AS display_id,
      COALESCE(r.row_json->>'username_changed_at', r.sd->>'profileUsernameChangedAt') AS username_changed_at,
      r.row_json->>'updated_at' AS updated_at,
      COALESCE(r.sd->>'profileUsername', '') AS username,
      COALESCE(r.sd->>'playerName', 'Player') AS nickname,
      COALESCE(r.sd->>'profileBio', '') AS bio,
      COALESCE(r.sd->>'profileAvatarUrl', '') AS avatar_url,
      GREATEST(0, CASE WHEN (r.sd->>'coins') ~ '^-?\d+(\.\d+)?$' THEN (r.sd->>'coins')::numeric ELSE 0 END)::bigint AS coins,
      GREATEST(0, CASE WHEN (r.sd->>'accountXp') ~ '^-?\d+(\.\d+)?$' THEN (r.sd->>'accountXp')::numeric ELSE 0 END)::bigint AS account_xp,
      GREATEST(1, CASE WHEN (r.sd->>'accountLevel') ~ '^-?\d+(\.\d+)?$' THEN (r.sd->>'accountLevel')::numeric ELSE 1 END)::integer AS account_level,
      GREATEST(0, CASE WHEN (r.sd->>'highScore') ~ '^-?\d+(\.\d+)?$' THEN (r.sd->>'highScore')::numeric ELSE 0 END)::bigint AS high_score,
      GREATEST(1, CASE WHEN (r.sd->>'maxWave') ~ '^-?\d+(\.\d+)?$' THEN (r.sd->>'maxWave')::numeric ELSE 1 END)::integer AS max_wave,
      COALESCE(r.sd->>'activeColor', 'default') AS active_color,
      COALESCE(r.sd->>'showcaseChassis', 'basic') AS showcase_chassis
    FROM rows r
  ),
  filtered AS (
    SELECT *
    FROM shaped s
    WHERE q = ''
       OR LOWER(s.email) LIKE '%' || q || '%'
       OR LOWER(s.user_id::text) LIKE '%' || q || '%'
       OR LOWER(s.username) LIKE '%' || q || '%'
       OR LOWER(s.nickname) LIKE '%' || q || '%'
       OR LOWER(s.auth_display_name) LIKE '%' || q || '%'
       OR (REPLACE(q, '#', '') <> '' AND LOWER(COALESCE(s.display_id, '')) LIKE '%' || REPLACE(q, '#', '') || '%')
  )
  SELECT COUNT(*)::integer INTO total_count FROM filtered;

  WITH rows AS (
    SELECT
      u.id AS user_id,
      COALESCE(u.email, '') AS email,
      u.email_confirmed_at,
      u.created_at,
      u.last_sign_in_at,
      COALESCE(u.raw_user_meta_data->>'display_name', u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', '') AS auth_display_name,
      (ps.user_id IS NOT NULL) AS has_save,
      to_jsonb(ps) AS row_json,
      COALESCE(ps.save_data, '{}'::jsonb) AS sd
    FROM auth.users u
    LEFT JOIN public.player_saves ps ON ps.user_id = u.id
  ),
  shaped AS (
    SELECT
      r.user_id,
      r.email,
      r.email_confirmed_at,
      r.created_at,
      r.last_sign_in_at,
      r.auth_display_name,
      r.has_save,
      COALESCE(r.row_json->>'display_id', r.row_json->>'account_number', r.row_json->>'player_number', r.row_json->>'seq_id') AS display_id,
      COALESCE(r.row_json->>'username_changed_at', r.sd->>'profileUsernameChangedAt') AS username_changed_at,
      r.row_json->>'updated_at' AS updated_at,
      COALESCE(r.sd->>'profileUsername', '') AS username,
      COALESCE(r.sd->>'playerName', 'Player') AS nickname,
      COALESCE(r.sd->>'profileBio', '') AS bio,
      COALESCE(r.sd->>'profileAvatarUrl', '') AS avatar_url,
      GREATEST(0, CASE WHEN (r.sd->>'coins') ~ '^-?\d+(\.\d+)?$' THEN (r.sd->>'coins')::numeric ELSE 0 END)::bigint AS coins,
      GREATEST(0, CASE WHEN (r.sd->>'accountXp') ~ '^-?\d+(\.\d+)?$' THEN (r.sd->>'accountXp')::numeric ELSE 0 END)::bigint AS account_xp,
      GREATEST(1, CASE WHEN (r.sd->>'accountLevel') ~ '^-?\d+(\.\d+)?$' THEN (r.sd->>'accountLevel')::numeric ELSE 1 END)::integer AS account_level,
      GREATEST(0, CASE WHEN (r.sd->>'highScore') ~ '^-?\d+(\.\d+)?$' THEN (r.sd->>'highScore')::numeric ELSE 0 END)::bigint AS high_score,
      GREATEST(1, CASE WHEN (r.sd->>'maxWave') ~ '^-?\d+(\.\d+)?$' THEN (r.sd->>'maxWave')::numeric ELSE 1 END)::integer AS max_wave,
      COALESCE(r.sd->>'activeColor', 'default') AS active_color,
      COALESCE(r.sd->>'showcaseChassis', 'basic') AS showcase_chassis
    FROM rows r
  ),
  filtered AS (
    SELECT *
    FROM shaped s
    WHERE q = ''
       OR LOWER(s.email) LIKE '%' || q || '%'
       OR LOWER(s.user_id::text) LIKE '%' || q || '%'
       OR LOWER(s.username) LIKE '%' || q || '%'
       OR LOWER(s.nickname) LIKE '%' || q || '%'
       OR LOWER(s.auth_display_name) LIKE '%' || q || '%'
       OR (REPLACE(q, '#', '') <> '' AND LOWER(COALESCE(s.display_id, '')) LIKE '%' || REPLACE(q, '#', '') || '%')
    ORDER BY s.last_sign_in_at DESC NULLS LAST, s.created_at DESC NULLS LAST
    LIMIT lim OFFSET off
  )
  SELECT COALESCE(
    jsonb_agg(to_jsonb(filtered) ORDER BY filtered.last_sign_in_at DESC NULLS LAST, filtered.created_at DESC NULLS LAST),
    '[]'::jsonb
  )
  INTO items
  FROM filtered;

  RETURN jsonb_build_object(
    'total', total_count,
    'accounts', items
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_list_accounts(text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_accounts(text, integer, integer) TO authenticated;


CREATE OR REPLACE FUNCTION public.admin_get_account(target_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  result jsonb;
BEGIN
  PERFORM public._assert_falo_admin();

  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'Target user ID is required.' USING ERRCODE = '22023';
  END IF;

  SELECT jsonb_build_object(
    'user_id', u.id,
    'email', COALESCE(u.email, ''),
    'email_confirmed_at', u.email_confirmed_at,
    'created_at', u.created_at,
    'last_sign_in_at', u.last_sign_in_at,
    'auth_display_name', COALESCE(u.raw_user_meta_data->>'display_name', u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', ''),
    'raw_user_meta_data', COALESCE(u.raw_user_meta_data, '{}'::jsonb),
    'has_save', (ps.user_id IS NOT NULL),
    'display_id', COALESCE(to_jsonb(ps)->>'display_id', to_jsonb(ps)->>'account_number', to_jsonb(ps)->>'player_number', to_jsonb(ps)->>'seq_id'),
    'username_changed_at', COALESCE(to_jsonb(ps)->>'username_changed_at', ps.save_data->>'profileUsernameChangedAt'),
    'updated_at', to_jsonb(ps)->>'updated_at',
    'username', COALESCE(ps.save_data->>'profileUsername', ''),
    'nickname', COALESCE(ps.save_data->>'playerName', 'Player'),
    'bio', COALESCE(ps.save_data->>'profileBio', ''),
    'avatar_url', COALESCE(ps.save_data->>'profileAvatarUrl', ''),
    'coins', GREATEST(0, CASE WHEN (ps.save_data->>'coins') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'coins')::numeric ELSE 0 END)::bigint,
    'account_xp', GREATEST(0, CASE WHEN (ps.save_data->>'accountXp') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'accountXp')::numeric ELSE 0 END)::bigint,
    'account_level', GREATEST(1, CASE WHEN (ps.save_data->>'accountLevel') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'accountLevel')::numeric ELSE 1 END)::integer,
    'high_score', GREATEST(0, CASE WHEN (ps.save_data->>'highScore') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'highScore')::numeric ELSE 0 END)::bigint,
    'max_wave', GREATEST(1, CASE WHEN (ps.save_data->>'maxWave') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'maxWave')::numeric ELSE 1 END)::integer,
    'active_color', COALESCE(ps.save_data->>'activeColor', 'default'),
    'showcase_chassis', COALESCE(ps.save_data->>'showcaseChassis', 'basic'),
    'save_data', COALESCE(ps.save_data, '{}'::jsonb)
  )
  INTO result
  FROM auth.users u
  LEFT JOIN public.player_saves ps ON ps.user_id = u.id
  WHERE u.id = target_user_id;

  IF result IS NULL THEN
    RAISE EXCEPTION 'Account not found.' USING ERRCODE = 'P0002';
  END IF;

  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_get_account(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_get_account(uuid) TO authenticated;


CREATE OR REPLACE FUNCTION public.admin_update_account(
  target_user_id uuid,
  patch jsonb DEFAULT '{}'::jsonb,
  clear_username_cooldown boolean DEFAULT false,
  replace_save_data jsonb DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  user_exists boolean := false;
  cur_save jsonb := '{}'::jsonb;
  next_save jsonb := '{}'::jsonb;
  has_cooldown_col boolean := false;
  clean_username text;
  clean_nickname text;
  clean_bio text;
  clean_avatar text;
  clean_auth_name text;
  conflict_exists boolean := false;
  num_val numeric;
BEGIN
  PERFORM public._assert_falo_admin();

  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'Target user ID is required.' USING ERRCODE = '22023';
  END IF;

  SELECT EXISTS(SELECT 1 FROM auth.users WHERE id = target_user_id) INTO user_exists;
  IF NOT user_exists THEN
    RAISE EXCEPTION 'Account not found.' USING ERRCODE = 'P0002';
  END IF;

  IF patch IS NULL OR jsonb_typeof(patch) <> 'object' THEN
    patch := '{}'::jsonb;
  END IF;

  SELECT COALESCE(save_data, '{}'::jsonb)
  INTO cur_save
  FROM public.player_saves
  WHERE user_id = target_user_id;

  IF cur_save IS NULL OR jsonb_typeof(cur_save) <> 'object' THEN
    cur_save := '{}'::jsonb;
  END IF;

  IF replace_save_data IS NOT NULL THEN
    IF jsonb_typeof(replace_save_data) <> 'object' THEN
      RAISE EXCEPTION 'save_data must be a JSON object.' USING ERRCODE = '22023';
    END IF;
    next_save := replace_save_data;
  ELSE
    next_save := cur_save;
  END IF;

  IF patch ? 'username' THEN
    clean_username := LEFT(TRIM(REGEXP_REPLACE(COALESCE(patch->>'username', ''), E'[\\r\\n\\t\\x00-\\x1F\\x7F]+', ' ', 'g')), 20);
    IF clean_username <> '' THEN
      SELECT EXISTS(
        SELECT 1
        FROM public.player_saves ps
        WHERE ps.user_id <> target_user_id
          AND LOWER(TRIM(COALESCE(ps.save_data->>'profileUsername', ''))) = LOWER(clean_username)
      ) INTO conflict_exists;
      IF conflict_exists THEN
        RAISE EXCEPTION 'Username "%" is already taken by another account.', clean_username USING ERRCODE = '23505';
      END IF;
    END IF;
    next_save := jsonb_set(next_save, '{profileUsername}', to_jsonb(clean_username), true);
  END IF;

  IF patch ? 'nickname' THEN
    clean_nickname := LEFT(TRIM(REGEXP_REPLACE(COALESCE(patch->>'nickname', ''), E'[\\r\\n\\t\\x00-\\x1F\\x7F]+', ' ', 'g')), 20);
    IF clean_nickname = '' THEN
      clean_nickname := 'Player';
    END IF;
    next_save := jsonb_set(next_save, '{playerName}', to_jsonb(clean_nickname), true);
  END IF;

  IF patch ? 'bio' THEN
    clean_bio := LEFT(TRIM(REGEXP_REPLACE(COALESCE(patch->>'bio', ''), E'[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F]+', '', 'g')), 160);
    next_save := jsonb_set(next_save, '{profileBio}', to_jsonb(clean_bio), true);
  END IF;

  IF patch ? 'avatarUrl' THEN
    clean_avatar := TRIM(COALESCE(patch->>'avatarUrl', ''));
    IF clean_avatar = '' THEN
      next_save := jsonb_set(next_save, '{profileAvatarUrl}', 'null'::jsonb, true);
    ELSIF clean_avatar ~* '^https://[^\s]+$' AND LENGTH(clean_avatar) <= 512 THEN
      next_save := jsonb_set(next_save, '{profileAvatarUrl}', to_jsonb(clean_avatar), true);
    ELSE
      RAISE EXCEPTION 'Avatar URL must be a valid https:// URL.' USING ERRCODE = '22023';
    END IF;
  END IF;

  IF patch ? 'coins' AND (patch->>'coins') ~ '^-?\d+(\.\d+)?$' THEN
    num_val := GREATEST(0, FLOOR((patch->>'coins')::numeric));
    next_save := jsonb_set(next_save, '{coins}', to_jsonb(num_val::bigint), true);
  END IF;

  IF patch ? 'accountXp' AND (patch->>'accountXp') ~ '^-?\d+(\.\d+)?$' THEN
    num_val := GREATEST(0, FLOOR((patch->>'accountXp')::numeric));
    next_save := jsonb_set(next_save, '{accountXp}', to_jsonb(num_val::bigint), true);
  END IF;

  IF patch ? 'accountLevel' AND (patch->>'accountLevel') ~ '^-?\d+(\.\d+)?$' THEN
    num_val := GREATEST(1, LEAST(999, FLOOR((patch->>'accountLevel')::numeric)));
    next_save := jsonb_set(next_save, '{accountLevel}', to_jsonb(num_val::integer), true);
  END IF;

  IF patch ? 'highScore' AND (patch->>'highScore') ~ '^-?\d+(\.\d+)?$' THEN
    num_val := GREATEST(0, FLOOR((patch->>'highScore')::numeric));
    next_save := jsonb_set(next_save, '{highScore}', to_jsonb(num_val::bigint), true);
  END IF;

  IF patch ? 'maxWave' AND (patch->>'maxWave') ~ '^-?\d+(\.\d+)?$' THEN
    num_val := GREATEST(1, FLOOR((patch->>'maxWave')::numeric));
    next_save := jsonb_set(next_save, '{maxWave}', to_jsonb(num_val::integer), true);
  END IF;

  IF patch ? 'activeColor' THEN
    next_save := jsonb_set(next_save, '{activeColor}', to_jsonb(LEFT(TRIM(COALESCE(patch->>'activeColor', 'default')), 40)), true);
  END IF;

  IF patch ? 'showcaseChassis' THEN
    next_save := jsonb_set(next_save, '{showcaseChassis}', to_jsonb(LEFT(TRIM(COALESCE(patch->>'showcaseChassis', 'basic')), 60)), true);
  END IF;

  IF clear_username_cooldown THEN
    next_save := jsonb_set(next_save, '{profileUsernameChangedAt}', 'null'::jsonb, true);
  END IF;

  SELECT EXISTS(
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'player_saves'
      AND column_name = 'username_changed_at'
  ) INTO has_cooldown_col;

  IF has_cooldown_col AND (clear_username_cooldown OR (patch ? 'username') OR replace_save_data IS NOT NULL) THEN
    EXECUTE 'UPDATE public.player_saves SET username_changed_at = NULL WHERE user_id = $1'
    USING target_user_id;
  END IF;

  INSERT INTO public.player_saves (user_id, save_data)
  VALUES (target_user_id, next_save)
  ON CONFLICT (user_id)
  DO UPDATE SET save_data = EXCLUDED.save_data;

  IF has_cooldown_col AND clear_username_cooldown THEN
    EXECUTE 'UPDATE public.player_saves SET username_changed_at = NULL WHERE user_id = $1'
    USING target_user_id;
  END IF;

  IF patch ? 'authDisplayName' THEN
    clean_auth_name := LEFT(TRIM(REGEXP_REPLACE(COALESCE(patch->>'authDisplayName', ''), E'[\\r\\n\\t\\x00-\\x1F\\x7F]+', ' ', 'g')), 64);
    UPDATE auth.users
    SET raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb)
      || jsonb_build_object('display_name', clean_auth_name, 'full_name', clean_auth_name)
    WHERE id = target_user_id;
  END IF;

  RETURN public.admin_get_account(target_user_id);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_account(uuid, jsonb, boolean, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_account(uuid, jsonb, boolean, jsonb) TO authenticated;


CREATE OR REPLACE FUNCTION public.admin_reset_account_save(target_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  has_cooldown_col boolean := false;
BEGIN
  PERFORM public._assert_falo_admin();

  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'Target user ID is required.' USING ERRCODE = '22023';
  END IF;

  SELECT EXISTS(
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'player_saves'
      AND column_name = 'username_changed_at'
  ) INTO has_cooldown_col;

  IF has_cooldown_col THEN
    EXECUTE 'UPDATE public.player_saves SET username_changed_at = NULL WHERE user_id = $1'
    USING target_user_id;
  END IF;

  INSERT INTO public.player_saves (user_id, save_data)
  VALUES (target_user_id, '{}'::jsonb)
  ON CONFLICT (user_id)
  DO UPDATE SET save_data = '{}'::jsonb;

  RETURN public.admin_get_account(target_user_id);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_reset_account_save(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_reset_account_save(uuid) TO authenticated;
