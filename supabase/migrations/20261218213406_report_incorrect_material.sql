BEGIN;

-- 0. Pre-check: extensions schema & pgcrypto, validate existing private/app_secrets, and ensure new targets do not exist
DO $$
DECLARE
  v_pgcrypto_schema text;
  v_priv_owner text;
  v_app_secrets_oid oid;
  v_missing_cols integer;
  v_unexpected_cols integer;
BEGIN
  IF pg_catalog.to_regnamespace('extensions') IS NULL THEN
    RAISE EXCEPTION 'MIGRATION ABORTED: "extensions" schema does not exist.';
  END IF;

  SELECT n.nspname INTO v_pgcrypto_schema
  FROM pg_catalog.pg_extension e
  JOIN pg_catalog.pg_namespace n ON n.oid = e.extnamespace
  WHERE e.extname = 'pgcrypto';

  IF v_pgcrypto_schema IS NOT NULL AND v_pgcrypto_schema <> 'extensions' THEN
    RAISE EXCEPTION 'MIGRATION ABORTED: pgcrypto is installed in schema "%" instead of "extensions".', v_pgcrypto_schema;
  END IF;

  -- Validate existing private schema if present
  IF pg_catalog.to_regnamespace('private') IS NOT NULL THEN
    SELECT pg_catalog.pg_get_userbyid(nspowner) INTO v_priv_owner
    FROM pg_catalog.pg_namespace WHERE nspname = 'private';

    IF v_priv_owner <> 'postgres'
       OR pg_catalog.has_schema_privilege('anon', 'private', 'USAGE')
       OR pg_catalog.has_schema_privilege('anon', 'private', 'CREATE')
       OR pg_catalog.has_schema_privilege('authenticated', 'private', 'USAGE')
       OR pg_catalog.has_schema_privilege('authenticated', 'private', 'CREATE') THEN
      RAISE EXCEPTION 'MIGRATION ABORTED: existing private schema has invalid owner or client privileges.';
    END IF;
  END IF;

  -- Strictly validate existing private.app_secrets if present (do not recreate/overwrite)
  v_app_secrets_oid := pg_catalog.to_regclass('private.app_secrets');
  IF v_app_secrets_oid IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM pg_catalog.pg_class c
      WHERE c.oid = v_app_secrets_oid
        AND (pg_catalog.pg_get_userbyid(c.relowner) <> 'postgres'
             OR NOT c.relrowsecurity
             OR NOT c.relforcerowsecurity
             OR pg_catalog.has_table_privilege('anon', c.oid, 'SELECT, INSERT, UPDATE, DELETE, REFERENCES, TRIGGER')
             OR pg_catalog.has_table_privilege('authenticated', c.oid, 'SELECT, INSERT, UPDATE, DELETE, REFERENCES, TRIGGER'))
    ) THEN
      RAISE EXCEPTION 'MIGRATION ABORTED: existing private.app_secrets owner, RLS/FORCE RLS, or client privileges invalid.';
    END IF;

    IF EXISTS (
      SELECT 1 FROM pg_catalog.pg_class c
      CROSS JOIN LATERAL pg_catalog.aclexplode(COALESCE(c.relacl, ARRAY[]::aclitem[])) a
      LEFT JOIN pg_catalog.pg_roles r ON r.oid = a.grantee
      WHERE c.oid = v_app_secrets_oid
        AND (a.grantee = 0 OR r.rolname IS DISTINCT FROM 'postgres')
    ) OR EXISTS (
      SELECT 1 FROM pg_catalog.pg_policies
      WHERE schemaname = 'private' AND tablename = 'app_secrets'
    ) THEN
      RAISE EXCEPTION 'MIGRATION ABORTED: existing private.app_secrets has unexpected ACLs or RLS policies.';
    END IF;

    WITH expected_cols(attname, data_type, is_notnull, default_expr) AS (
      VALUES
        ('key', 'text', true, NULL),
        ('value', 'text', true, NULL),
        ('updated_at', 'timestamp with time zone', true, 'now()')
    ),
    actual_cols AS (
      SELECT a.attname, pg_catalog.format_type(a.atttypid, a.atttypmod) AS data_type,
             a.attnotnull AS is_notnull, pg_catalog.pg_get_expr(d.adbin, d.adrelid) AS default_expr
      FROM pg_catalog.pg_attribute a
      LEFT JOIN pg_catalog.pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
      WHERE a.attrelid = v_app_secrets_oid AND a.attnum > 0 AND NOT a.attisdropped
    )
    SELECT
      (SELECT count(*) FROM expected_cols e WHERE NOT EXISTS (
         SELECT 1 FROM actual_cols a WHERE a.attname = e.attname AND a.data_type = e.data_type
           AND a.is_notnull = e.is_notnull AND a.default_expr IS NOT DISTINCT FROM e.default_expr)),
      (SELECT count(*) FROM actual_cols a WHERE NOT EXISTS (
         SELECT 1 FROM expected_cols e WHERE e.attname = a.attname))
    INTO v_missing_cols, v_unexpected_cols;

    IF v_missing_cols > 0 OR v_unexpected_cols > 0
       OR NOT EXISTS (
         SELECT 1 FROM pg_catalog.pg_constraint c
         JOIN pg_catalog.pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
         WHERE c.conrelid = v_app_secrets_oid AND c.contype = 'p' AND c.convalidated
           AND array_length(c.conkey, 1) = 1 AND a.attname = 'key'
       ) OR NOT EXISTS (
         SELECT 1 FROM pg_catalog.pg_constraint
         WHERE conrelid = v_app_secrets_oid AND contype = 'c' AND convalidated
           AND pg_catalog.regexp_replace(pg_catalog.pg_get_constraintdef(oid, true), '\s+', ' ', 'g') IN (
             'CHECK ((value ~ ''^[0-9a-f]{64}$''::text))',
             'CHECK (value ~ ''^[0-9a-f]{64}$''::text)'
           )
       ) OR (SELECT count(*) FROM pg_catalog.pg_constraint WHERE conrelid = v_app_secrets_oid AND contype = 'c') <> 1 THEN
      RAISE EXCEPTION 'MIGRATION ABORTED: existing private.app_secrets structure or constraints mismatch.';
    END IF;
  END IF;

  -- New target objects must NOT already exist
  IF pg_catalog.to_regclass('private.report_nonces') IS NOT NULL
     OR pg_catalog.to_regclass('public.material_reports') IS NOT NULL
     OR pg_catalog.to_regprocedure('public.submit_material_report(uuid, text, text, text, bigint, uuid, text)') IS NOT NULL THEN
    RAISE EXCEPTION 'MIGRATION ABORTED: one or more new target objects already exist. Inspect before proceeding.';
  END IF;
END $$;

-- 1. Ensure pgcrypto is installed in extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- 2. Private schema & tables (preserve existing private schema and app_secrets)
CREATE SCHEMA IF NOT EXISTS private;
ALTER SCHEMA private OWNER TO postgres;
REVOKE ALL ON SCHEMA private FROM public, anon, authenticated;

CREATE TABLE IF NOT EXISTS private.app_secrets (
  key text PRIMARY KEY,
  value text NOT NULL CHECK (value ~ '^[0-9a-f]{64}$'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE private.app_secrets OWNER TO postgres;
ALTER TABLE private.app_secrets ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.app_secrets FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.app_secrets FROM public, anon, authenticated;

CREATE TABLE private.report_nonces (
  nonce uuid PRIMARY KEY,
  expires_at timestamptz NOT NULL
);
CREATE INDEX report_nonces_expires_idx
  ON private.report_nonces (expires_at);
ALTER TABLE private.report_nonces OWNER TO postgres;
ALTER TABLE private.report_nonces ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.report_nonces FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.report_nonces FROM public, anon, authenticated;

-- 3. Public material_reports table
CREATE TABLE public.material_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid NOT NULL REFERENCES public.materials(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (
    reason IN (
      'incorrect_content',
      'outdated_material',
      'broken_pdf',
      'wrong_subject_unit',
      'other'
    )
  ),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 500),
  status text NOT NULL DEFAULT 'open' CHECK (
    status IN ('open', 'reviewed', 'resolved', 'dismissed')
  ),
  reporter_hash text NOT NULL CHECK (reporter_hash ~ '^[0-9a-f]{64}$'),
  admin_note text NOT NULL DEFAULT '' CHECK (char_length(admin_note) <= 500),
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.material_reports OWNER TO postgres;

CREATE UNIQUE INDEX material_reports_open_dedupe_idx
  ON public.material_reports (material_id, reporter_hash)
  WHERE status = 'open';

CREATE INDEX material_reports_status_created_idx
  ON public.material_reports (status, created_at DESC);

CREATE INDEX material_reports_rate_limit_idx
  ON public.material_reports (reporter_hash, created_at DESC);

-- 4. Lock down privileges & enforce RLS
ALTER TABLE public.material_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.material_reports FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.material_reports FROM public, anon, authenticated;
GRANT SELECT, DELETE ON TABLE public.material_reports TO authenticated;
GRANT UPDATE (status, admin_note, reviewed_by, reviewed_at)
  ON TABLE public.material_reports TO authenticated;

CREATE POLICY "Admins can view material reports"
  ON public.material_reports
  FOR SELECT
  TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY "Admins can update material reports"
  ON public.material_reports
  FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK (
    (SELECT public.is_admin())
    AND (reviewed_by IS NULL OR reviewed_by = (SELECT auth.uid()))
  );

CREATE POLICY "Admins can delete material reports"
  ON public.material_reports
  FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- 5. Server-signed RPC: public.submit_material_report(...)
-- Canonical description rule (matches TypeScript):
--   replace CRLF with LF, then trim ASCII whitespace [ \t\n\r\f] + chr(11) (\v)
CREATE OR REPLACE FUNCTION public.submit_material_report(
  p_material_id uuid,
  p_reason text,
  p_description text,
  p_reporter_hash text,
  p_issued_at bigint,
  p_nonce uuid,
  p_signature text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_secret text;
  v_now_epoch bigint := extract(epoch FROM now())::bigint;
  v_clean_desc text := pg_catalog.btrim(
    pg_catalog.replace(coalesce(p_description, ''), E'\r\n', E'\n'),
    E' \t\n\r\f' || pg_catalog.chr(11)
  );
  v_desc_hash text;
  v_payload text;
  v_expected_sig text;
  v_recent_count integer;
BEGIN
  IF p_material_id IS NULL
     OR p_reason IS NULL
     OR p_reporter_hash IS NULL OR p_reporter_hash !~ '^[0-9a-f]{64}$'
     OR p_signature IS NULL OR p_signature !~ '^[0-9a-f]{64}$'
     OR p_nonce IS NULL
     OR p_issued_at IS NULL THEN
    RAISE EXCEPTION 'Invalid report parameters' USING ERRCODE = '42501';
  END IF;

  IF p_reason NOT IN (
    'incorrect_content',
    'outdated_material',
    'broken_pdf',
    'wrong_subject_unit',
    'other'
  ) THEN
    RAISE EXCEPTION 'Invalid report reason' USING ERRCODE = '22023';
  END IF;

  IF pg_catalog.char_length(v_clean_desc) > 500 THEN
    RAISE EXCEPTION 'Description must be 500 characters or fewer' USING ERRCODE = '22023';
  END IF;

  -- Overflow-safe 60-second timestamp bounds
  IF p_issued_at < (v_now_epoch - 60) OR p_issued_at > (v_now_epoch + 60) THEN
    RAISE EXCEPTION 'Expired report signature' USING ERRCODE = '42501';
  END IF;

  SELECT value INTO v_secret
  FROM private.app_secrets
  WHERE key = 'report_hmac_secret';

  IF v_secret IS NULL OR v_secret !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Report signing secret unavailable' USING ERRCODE = '42501';
  END IF;

  v_desc_hash := encode(
    extensions.digest(pg_catalog.convert_to(v_clean_desc, 'UTF8'), 'sha256'),
    'hex'
  );
  v_payload := p_material_id::text || ':' || p_reason || ':' || v_desc_hash || ':'
    || p_reporter_hash || ':' || p_issued_at::text || ':' || p_nonce::text;

  v_expected_sig := encode(
    extensions.hmac(
      pg_catalog.convert_to(v_payload, 'UTF8'),
      pg_catalog.convert_to(v_secret, 'UTF8'),
      'sha256'
    ),
    'hex'
  );

  -- Double-HMAC comparison (not formally constant-time at C level)
  IF extensions.hmac(
       pg_catalog.convert_to(p_signature, 'UTF8'),
       pg_catalog.convert_to(v_secret, 'UTF8'),
       'sha256'
     ) IS DISTINCT FROM extensions.hmac(
       pg_catalog.convert_to(v_expected_sig, 'UTF8'),
       pg_catalog.convert_to(v_secret, 'UTF8'),
       'sha256'
     ) THEN
    RAISE EXCEPTION 'Unauthorized report submission' USING ERRCODE = '42501';
  END IF;

  DELETE FROM private.report_nonces WHERE expires_at < now();
  INSERT INTO private.report_nonces (nonce, expires_at)
  VALUES (p_nonce, now() + interval '5 minutes')
  ON CONFLICT (nonce) DO NOTHING;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Replayed report submission' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.materials m
    JOIN public.subjects s ON s.id = m.subject_id
    WHERE m.id = p_material_id
      AND m.publication_status = 'published'
      AND s.is_published = true
      AND s.is_sample = false
  ) THEN
    RAISE EXCEPTION 'Material not found' USING ERRCODE = 'P0002';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_reporter_hash, 0)
  );

  SELECT count(*) INTO v_recent_count
  FROM public.material_reports
  WHERE reporter_hash = p_reporter_hash
    AND created_at >= now() - interval '1 hour';

  IF v_recent_count >= 5 THEN
    RAISE EXCEPTION 'Rate limit exceeded' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.material_reports (
    material_id,
    reason,
    description,
    status,
    reporter_hash,
    admin_note,
    reviewed_by,
    reviewed_at
  )
  VALUES (
    p_material_id,
    p_reason,
    v_clean_desc,
    'open',
    p_reporter_hash,
    '',
    NULL,
    NULL
  );
END;
$$;

ALTER FUNCTION public.submit_material_report(uuid, text, text, text, bigint, uuid, text)
  OWNER TO postgres;
REVOKE ALL ON FUNCTION public.submit_material_report(uuid, text, text, text, bigint, uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_material_report(uuid, text, text, text, bigint, uuid, text) TO anon, authenticated;

COMMIT;
