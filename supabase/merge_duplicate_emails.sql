-- ============================================================================
-- Falo.io: Merge duplicate Supabase accounts that share the same email
-- ============================================================================
-- Run this script in the Supabase Dashboard -> SQL Editor (as postgres/admin).
-- It NEVER runs from the browser and requires no admin keys in the app.
--
-- How the MAIN account is selected per normalized email (LOWER(TRIM(email))):
--   1. Only verified accounts (email_confirmed_at IS NOT NULL) are grouped, so
--      an unverified email signup cannot hijack a real account.
--   2. Ranks by combined progress prioritizing highest account level and coins:
--        (effective_level * 10000) + coins DESC
--      Tie-breakers:
--        effective_level DESC, coins DESC, account_xp DESC,
--        unlocked_chassis_count DESC, high_score DESC, max_wave DESC,
--        created_at ASC, user_id ASC
--
-- Runs as a single atomic DO $$ block with NO temp tables, so it always works
-- cleanly in the Supabase SQL Editor regardless of statement splitting.
-- Backs up every affected row into public.player_saves_merge_backup (and
-- public.friendships_merge_backup if public.friendships exists).
-- ============================================================================


-- ----------------------------------------------------------------------------
-- OPTIONAL STEP 1: DRY-RUN PREVIEW (uncomment and run alone to preview first)
-- ----------------------------------------------------------------------------
/*
WITH candidates AS (
  SELECT
    LOWER(TRIM(u.email)) AS normalized_email,
    u.id AS user_id,
    u.created_at,
    ps.user_id IS NOT NULL AS has_save,
    GREATEST(0, CASE WHEN (ps.save_data->>'coins') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'coins')::numeric ELSE 0 END)::bigint AS coins,
    GREATEST(0, CASE WHEN (ps.save_data->>'accountXp') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'accountXp')::numeric ELSE 0 END)::bigint AS account_xp,
    GREATEST(1, CASE WHEN (ps.save_data->>'accountLevel') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'accountLevel')::numeric ELSE 1 END)::integer AS account_level,
    GREATEST(0, CASE WHEN (ps.save_data->>'highScore') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'highScore')::numeric ELSE 0 END)::bigint AS high_score,
    GREATEST(1, CASE WHEN (ps.save_data->>'maxWave') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'maxWave')::numeric ELSE 1 END)::integer AS max_wave,
    COALESCE(jsonb_array_length(
      CASE WHEN jsonb_typeof(ps.save_data->'unlockedChassis') = 'array'
           THEN ps.save_data->'unlockedChassis' ELSE '[]'::jsonb END
    ), 0) AS unlocked_chassis_count,
    COALESCE(ps.save_data->>'profileUsername', '') AS profile_username,
    COALESCE(ps.save_data->>'playerName', 'Player') AS player_name
  FROM auth.users u
  LEFT JOIN public.player_saves ps ON ps.user_id = u.id
  WHERE u.email IS NOT NULL
    AND TRIM(u.email) <> ''
    AND u.email_confirmed_at IS NOT NULL
),
duplicate_emails AS (
  SELECT normalized_email
  FROM candidates
  GROUP BY normalized_email
  HAVING COUNT(*) > 1
),
ranked AS (
  SELECT
    c.*,
    ROW_NUMBER() OVER (
      PARTITION BY c.normalized_email
      ORDER BY
        c.has_save DESC,
        ((c.account_level::numeric * 10000) + c.coins::numeric) DESC,
        c.account_level DESC,
        c.coins DESC,
        c.account_xp DESC,
        c.unlocked_chassis_count DESC,
        c.high_score DESC,
        c.max_wave DESC,
        c.created_at ASC,
        c.user_id ASC
    ) AS rn
  FROM candidates c
  INNER JOIN duplicate_emails d ON d.normalized_email = c.normalized_email
)
SELECT
  normalized_email,
  CASE WHEN rn = 1 THEN 'MAIN' ELSE 'DUPLICATE' END AS role,
  user_id,
  coins,
  account_level,
  account_xp,
  unlocked_chassis_count,
  high_score,
  max_wave,
  profile_username,
  player_name,
  created_at
FROM ranked
ORDER BY normalized_email, rn;
*/


-- ----------------------------------------------------------------------------
-- STEP 2: ATOMIC MERGE OF public.player_saves (+ public.friendships)
-- Safe to paste and hit Run directly in Supabase SQL Editor.
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  grp RECORD;
  dup RECORD;
  merged jsonb;
  dup_data jsonb;
  kv RECORD;
  arr_merged jsonb;
  main_claims bigint;
  dup_claims bigint;
  main_name text;
  dup_name text;
  main_user text;
  dup_user text;
  main_bio text;
  dup_bio text;
  val_a numeric;
  val_b numeric;
  has_friendships boolean;
  merged_groups integer := 0;
  merged_dups integer := 0;
  dup_ids uuid[] := ARRAY[]::uuid[];
BEGIN
  CREATE TABLE IF NOT EXISTS public.player_saves_merge_backup (
    backup_at timestamptz NOT NULL DEFAULT now(),
    normalized_email text NOT NULL,
    main_user_id uuid NOT NULL,
    user_id uuid NOT NULL,
    original_save_data jsonb
  );

  has_friendships := (to_regclass('public.friendships') IS NOT NULL);
  IF has_friendships THEN
    CREATE TABLE IF NOT EXISTS public.friendships_merge_backup (
      backup_at timestamptz NOT NULL DEFAULT now(),
      row_snapshot jsonb NOT NULL
    );
  END IF;

  FOR grp IN
    WITH candidates AS (
      SELECT
        LOWER(TRIM(u.email)) AS normalized_email,
        u.id AS user_id,
        u.created_at,
        (ps.user_id IS NOT NULL) AS has_save,
        GREATEST(0, CASE WHEN (ps.save_data->>'coins') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'coins')::numeric ELSE 0 END)::bigint AS coins,
        GREATEST(0, CASE WHEN (ps.save_data->>'accountXp') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'accountXp')::numeric ELSE 0 END)::bigint AS account_xp,
        GREATEST(1, CASE WHEN (ps.save_data->>'accountLevel') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'accountLevel')::numeric ELSE 1 END)::integer AS account_level,
        GREATEST(0, CASE WHEN (ps.save_data->>'highScore') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'highScore')::numeric ELSE 0 END)::bigint AS high_score,
        GREATEST(1, CASE WHEN (ps.save_data->>'maxWave') ~ '^-?\d+(\.\d+)?$' THEN (ps.save_data->>'maxWave')::numeric ELSE 1 END)::integer AS max_wave,
        COALESCE(jsonb_array_length(
          CASE WHEN jsonb_typeof(ps.save_data->'unlockedChassis') = 'array'
               THEN ps.save_data->'unlockedChassis' ELSE '[]'::jsonb END
        ), 0) AS unlocked_chassis_count,
        ps.save_data
      FROM auth.users u
      LEFT JOIN public.player_saves ps ON ps.user_id = u.id
      WHERE u.email IS NOT NULL
        AND TRIM(u.email) <> ''
        AND u.email_confirmed_at IS NOT NULL
    ),
    duplicate_emails AS (
      SELECT normalized_email
      FROM candidates
      GROUP BY normalized_email
      HAVING COUNT(*) > 1
    ),
    ranked AS (
      SELECT
        c.*,
        ROW_NUMBER() OVER (
          PARTITION BY c.normalized_email
          ORDER BY
            c.has_save DESC,
            ((c.account_level::numeric * 10000) + c.coins::numeric) DESC,
            c.account_level DESC,
            c.coins DESC,
            c.account_xp DESC,
            c.unlocked_chassis_count DESC,
            c.high_score DESC,
            c.max_wave DESC,
            c.created_at ASC,
            c.user_id ASC
        ) AS rn
      FROM candidates c
      INNER JOIN duplicate_emails d ON d.normalized_email = c.normalized_email
    )
    SELECT
      normalized_email,
      user_id AS main_user_id,
      has_save AS main_has_save,
      COALESCE(save_data, '{}'::jsonb) AS main_save_data
    FROM ranked
    WHERE rn = 1
    ORDER BY normalized_email
  LOOP
    merged_groups := merged_groups + 1;
    merged := COALESCE(grp.main_save_data, '{}'::jsonb);

    -- Back up main save row if present
    IF grp.main_has_save THEN
      INSERT INTO public.player_saves_merge_backup (normalized_email, main_user_id, user_id, original_save_data)
      VALUES (grp.normalized_email, grp.main_user_id, grp.main_user_id, grp.main_save_data);
    END IF;

    -- Collect and merge every duplicate user sharing this normalized_email
    dup_ids := ARRAY[]::uuid[];
    FOR dup IN
      SELECT
        u.id AS user_id,
        (ps.user_id IS NOT NULL) AS has_save,
        COALESCE(ps.save_data, '{}'::jsonb) AS save_data
      FROM auth.users u
      LEFT JOIN public.player_saves ps ON ps.user_id = u.id
      WHERE u.email IS NOT NULL
        AND TRIM(u.email) <> ''
        AND u.email_confirmed_at IS NOT NULL
        AND LOWER(TRIM(u.email)) = grp.normalized_email
        AND u.id <> grp.main_user_id
      ORDER BY u.created_at ASC, u.id ASC
    LOOP
      dup_ids := array_append(dup_ids, dup.user_id);
      merged_dups := merged_dups + 1;

      IF NOT dup.has_save THEN
        CONTINUE;
      END IF;

      -- Back up duplicate save row
      INSERT INTO public.player_saves_merge_backup (normalized_email, main_user_id, user_id, original_save_data)
      VALUES (grp.normalized_email, grp.main_user_id, dup.user_id, dup.save_data);

      dup_data := dup.save_data;

      -- Scalar maximums (highest coins, level, xp, score, wave)
      merged := jsonb_set(merged, '{coins}', to_jsonb(GREATEST(
        GREATEST(0, CASE WHEN (merged->>'coins') ~ '^-?\d+(\.\d+)?$' THEN (merged->>'coins')::numeric ELSE 0 END),
        GREATEST(0, CASE WHEN (dup_data->>'coins') ~ '^-?\d+(\.\d+)?$' THEN (dup_data->>'coins')::numeric ELSE 0 END)
      )::bigint), true);

      merged := jsonb_set(merged, '{accountXp}', to_jsonb(GREATEST(
        GREATEST(0, CASE WHEN (merged->>'accountXp') ~ '^-?\d+(\.\d+)?$' THEN (merged->>'accountXp')::numeric ELSE 0 END),
        GREATEST(0, CASE WHEN (dup_data->>'accountXp') ~ '^-?\d+(\.\d+)?$' THEN (dup_data->>'accountXp')::numeric ELSE 0 END)
      )::bigint), true);

      merged := jsonb_set(merged, '{accountLevel}', to_jsonb(GREATEST(
        GREATEST(1, CASE WHEN (merged->>'accountLevel') ~ '^-?\d+(\.\d+)?$' THEN (merged->>'accountLevel')::numeric ELSE 1 END),
        GREATEST(1, CASE WHEN (dup_data->>'accountLevel') ~ '^-?\d+(\.\d+)?$' THEN (dup_data->>'accountLevel')::numeric ELSE 1 END)
      )::integer), true);

      merged := jsonb_set(merged, '{highScore}', to_jsonb(GREATEST(
        GREATEST(0, CASE WHEN (merged->>'highScore') ~ '^-?\d+(\.\d+)?$' THEN (merged->>'highScore')::numeric ELSE 0 END),
        GREATEST(0, CASE WHEN (dup_data->>'highScore') ~ '^-?\d+(\.\d+)?$' THEN (dup_data->>'highScore')::numeric ELSE 0 END)
      )::bigint), true);

      merged := jsonb_set(merged, '{maxWave}', to_jsonb(GREATEST(
        GREATEST(1, CASE WHEN (merged->>'maxWave') ~ '^-?\d+(\.\d+)?$' THEN (merged->>'maxWave')::numeric ELSE 1 END),
        GREATEST(1, CASE WHEN (dup_data->>'maxWave') ~ '^-?\d+(\.\d+)?$' THEN (dup_data->>'maxWave')::numeric ELSE 1 END)
      )::integer), true);

      -- Preserve main identity fields; fill only if main is empty/default
      main_name := NULLIF(TRIM(COALESCE(merged->>'playerName', '')), '');
      dup_name := NULLIF(TRIM(COALESCE(dup_data->>'playerName', '')), '');
      IF (main_name IS NULL OR main_name = 'Player') AND dup_name IS NOT NULL AND dup_name <> 'Player' THEN
        merged := jsonb_set(merged, '{playerName}', to_jsonb(dup_name), true);
      END IF;

      main_user := NULLIF(TRIM(COALESCE(merged->>'profileUsername', '')), '');
      dup_user := NULLIF(TRIM(COALESCE(dup_data->>'profileUsername', '')), '');
      IF main_user IS NULL AND dup_user IS NOT NULL THEN
        merged := jsonb_set(merged, '{profileUsername}', to_jsonb(dup_user), true);
        IF dup_data ? 'profileUsernameChangedAt' THEN
          merged := jsonb_set(merged, '{profileUsernameChangedAt}', dup_data->'profileUsernameChangedAt', true);
        END IF;
      END IF;

      main_bio := NULLIF(TRIM(COALESCE(merged->>'playerBio', '')), '');
      dup_bio := NULLIF(TRIM(COALESCE(dup_data->>'playerBio', '')), '');
      IF main_bio IS NULL AND dup_bio IS NOT NULL THEN
        merged := jsonb_set(merged, '{playerBio}', to_jsonb(dup_bio), true);
      END IF;

      -- Boolean OR for color wheel unlock
      IF COALESCE(dup_data->>'unlockedColorWheel', 'false') = 'true' THEN
        merged := jsonb_set(merged, '{unlockedColorWheel}', 'true'::jsonb, true);
      END IF;

      -- Union unlocked arrays (deduplicated)
      SELECT COALESCE(jsonb_agg(DISTINCT elem), '["basic"]'::jsonb)
      INTO arr_merged
      FROM (
        SELECT 'basic' AS elem
        UNION ALL
        SELECT jsonb_array_elements_text(
          CASE WHEN jsonb_typeof(merged->'unlockedChassis') = 'array'
               THEN merged->'unlockedChassis' ELSE '[]'::jsonb END
        )
        UNION ALL
        SELECT jsonb_array_elements_text(
          CASE WHEN jsonb_typeof(dup_data->'unlockedChassis') = 'array'
               THEN dup_data->'unlockedChassis' ELSE '[]'::jsonb END
        )
      ) t;
      merged := jsonb_set(merged, '{unlockedChassis}', arr_merged, true);

      SELECT COALESCE(jsonb_agg(DISTINCT elem), '["default"]'::jsonb)
      INTO arr_merged
      FROM (
        SELECT 'default' AS elem
        UNION ALL
        SELECT jsonb_array_elements_text(
          CASE WHEN jsonb_typeof(merged->'unlockedColors') = 'array'
               THEN merged->'unlockedColors' ELSE '[]'::jsonb END
        )
        UNION ALL
        SELECT jsonb_array_elements_text(
          CASE WHEN jsonb_typeof(dup_data->'unlockedColors') = 'array'
               THEN dup_data->'unlockedColors' ELSE '[]'::jsonb END
        )
      ) t;
      merged := jsonb_set(merged, '{unlockedColors}', arr_merged, true);

      SELECT COALESCE(jsonb_agg(DISTINCT elem), '[]'::jsonb)
      INTO arr_merged
      FROM (
        SELECT jsonb_array_elements_text(
          CASE WHEN jsonb_typeof(merged->'unlockedAchievements') = 'array'
               THEN merged->'unlockedAchievements' ELSE '[]'::jsonb END
        ) AS elem
        UNION ALL
        SELECT jsonb_array_elements_text(
          CASE WHEN jsonb_typeof(dup_data->'unlockedAchievements') = 'array'
               THEN dup_data->'unlockedAchievements' ELSE '[]'::jsonb END
        )
      ) t;
      merged := jsonb_set(merged, '{unlockedAchievements}', arr_merged, true);

      -- Crew levels: take max per crew role
      IF jsonb_typeof(dup_data->'crewLevels') = 'object' THEN
        IF jsonb_typeof(merged->'crewLevels') <> 'object' THEN
          merged := jsonb_set(merged, '{crewLevels}', '{}'::jsonb, true);
        END IF;
        FOR kv IN SELECT key, value FROM jsonb_each_text(dup_data->'crewLevels') LOOP
          val_a := CASE WHEN (merged->'crewLevels'->>kv.key) ~ '^-?\d+(\.\d+)?$' THEN (merged->'crewLevels'->>kv.key)::numeric ELSE 0 END;
          val_b := CASE WHEN kv.value ~ '^-?\d+(\.\d+)?$' THEN kv.value::numeric ELSE 0 END;
          merged := jsonb_set(merged, ARRAY['crewLevels', kv.key], to_jsonb(GREATEST(val_a, val_b)::integer), true);
        END LOOP;
      END IF;

      -- Enemy kills: take max per enemy key
      IF jsonb_typeof(dup_data->'enemyKills') = 'object' THEN
        IF jsonb_typeof(merged->'enemyKills') <> 'object' THEN
          merged := jsonb_set(merged, '{enemyKills}', '{}'::jsonb, true);
        END IF;
        FOR kv IN SELECT key, value FROM jsonb_each_text(dup_data->'enemyKills') LOOP
          val_a := CASE WHEN (merged->'enemyKills'->>kv.key) ~ '^-?\d+(\.\d+)?$' THEN (merged->'enemyKills'->>kv.key)::numeric ELSE 0 END;
          val_b := CASE WHEN kv.value ~ '^-?\d+(\.\d+)?$' THEN kv.value::numeric ELSE 0 END;
          merged := jsonb_set(merged, ARRAY['enemyKills', kv.key], to_jsonb(GREATEST(val_a, val_b)::bigint), true);
        END LOOP;
      END IF;

      -- Achievement stats: take max per stat key
      IF jsonb_typeof(dup_data->'achievementStats') = 'object' THEN
        IF jsonb_typeof(merged->'achievementStats') <> 'object' THEN
          merged := jsonb_set(merged, '{achievementStats}', '{}'::jsonb, true);
        END IF;
        FOR kv IN SELECT key, value FROM jsonb_each_text(dup_data->'achievementStats') LOOP
          val_a := CASE WHEN (merged->'achievementStats'->>kv.key) ~ '^-?\d+(\.\d+)?$' THEN (merged->'achievementStats'->>kv.key)::numeric ELSE 0 END;
          val_b := CASE WHEN kv.value ~ '^-?\d+(\.\d+)?$' THEN kv.value::numeric ELSE 0 END;
          merged := jsonb_set(merged, ARRAY['achievementStats', kv.key], to_jsonb(GREATEST(val_a, val_b)::bigint), true);
        END LOOP;
      END IF;

      -- Keep whichever dailyRewards state has more total claims
      main_claims := CASE WHEN (merged->'dailyRewards'->>'totalClaims') ~ '^-?\d+$' THEN (merged->'dailyRewards'->>'totalClaims')::bigint ELSE 0 END;
      dup_claims := CASE WHEN (dup_data->'dailyRewards'->>'totalClaims') ~ '^-?\d+$' THEN (dup_data->'dailyRewards'->>'totalClaims')::bigint ELSE 0 END;
      IF dup_claims > main_claims THEN
        merged := jsonb_set(merged, '{dailyRewards}', dup_data->'dailyRewards', true);
      END IF;

      -- Carry over hiredAllies if MAIN has none
      IF jsonb_typeof(merged->'hiredAllies') <> 'array'
         OR jsonb_array_length(merged->'hiredAllies') = 0 THEN
        IF jsonb_typeof(dup_data->'hiredAllies') = 'array'
           AND jsonb_array_length(dup_data->'hiredAllies') > 0 THEN
          merged := jsonb_set(merged, '{hiredAllies}', dup_data->'hiredAllies', true);
        END IF;
      END IF;
    END LOOP;

    -- Save merged data onto main_user_id
    INSERT INTO public.player_saves (user_id, save_data)
    VALUES (grp.main_user_id, merged)
    ON CONFLICT (user_id) DO UPDATE
      SET save_data = EXCLUDED.save_data;

    -- Re-point friendships if table exists
    IF has_friendships AND array_length(dup_ids, 1) > 0 THEN
      INSERT INTO public.friendships_merge_backup (row_snapshot)
      SELECT to_jsonb(f)
      FROM public.friendships f
      WHERE f.requester_id = ANY(dup_ids)
         OR f.addressee_id = ANY(dup_ids);

      UPDATE public.friendships
      SET requester_id = grp.main_user_id
      WHERE requester_id = ANY(dup_ids);

      UPDATE public.friendships
      SET addressee_id = grp.main_user_id
      WHERE addressee_id = ANY(dup_ids);
    END IF;

    -- Remove duplicate save rows after merge and backup
    IF array_length(dup_ids, 1) > 0 THEN
      DELETE FROM public.player_saves
      WHERE user_id = ANY(dup_ids);
    END IF;
  END LOOP;

  -- Clean up any self-friendships or duplicate symmetric pairs created by merging
  IF has_friendships THEN
    DELETE FROM public.friendships
    WHERE requester_id = addressee_id;

    DELETE FROM public.friendships f
    USING (
      SELECT id,
             ROW_NUMBER() OVER (
               PARTITION BY LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id)
               ORDER BY (CASE WHEN status = 'accepted' THEN 0 ELSE 1 END), created_at ASC, id ASC
             ) AS rn
      FROM public.friendships
    ) d
    WHERE f.id = d.id AND d.rn > 1;
  END IF;

  RAISE NOTICE 'Merge complete: % duplicate email group(s) merged, % duplicate account(s) consolidated.', merged_groups, merged_dups;
END $$;


-- ----------------------------------------------------------------------------
-- OPTIONAL STEP 3: Consolidate auth.identities & remove duplicate auth.users
-- ----------------------------------------------------------------------------
-- Only uncomment and run AFTER confirming Step 2 merged saves look right.
/*
DO $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT DISTINCT main_user_id, user_id
    FROM public.player_saves_merge_backup
    WHERE user_id <> main_user_id
  LOOP
    UPDATE auth.identities ai
    SET user_id = rec.main_user_id
    WHERE ai.user_id = rec.user_id
      AND NOT EXISTS (
        SELECT 1 FROM auth.identities existing
        WHERE existing.user_id = rec.main_user_id
          AND existing.provider = ai.provider
      );

    DELETE FROM auth.users u
    WHERE u.id = rec.user_id
      AND NOT EXISTS (
        SELECT 1 FROM public.player_saves ps WHERE ps.user_id = u.id
      );
  END LOOP;
END $$;
*/
