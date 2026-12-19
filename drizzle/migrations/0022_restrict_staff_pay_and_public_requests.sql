CREATE OR REPLACE FUNCTION public.can_manage_school_payroll(
  _user_id uuid,
  _route_id uuid,
  _driver_ids uuid[],
  _supervisor_ids uuid[]
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  _employee_cities text[];
  _legacy_city text;
  _allowed_cities text[];
  _target_cities text[] := ARRAY[]::text[];
  _route_city text;
  _target_city text;
BEGIN
  IF _user_id IS NULL OR (auth.role() <> 'service_role' AND _user_id IS DISTINCT FROM auth.uid()) THEN
    RETURN false;
  END IF;

  IF public.has_role(_user_id, 'super_admin') OR public.has_department(_user_id, 'finance') THEN
    RETURN true;
  END IF;
  IF NOT public.has_department(_user_id, 'operations') THEN
    RETURN false;
  END IF;

  SELECT e.cities, e.city
    INTO _employee_cities, _legacy_city
  FROM public.employees e
  WHERE e.user_id = _user_id AND e.is_active = true;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  _allowed_cities := COALESCE(_employee_cities, ARRAY[]::text[]);
  IF cardinality(_allowed_cities) = 0 AND _legacy_city IS NOT NULL THEN
    _allowed_cities := ARRAY[_legacy_city];
  END IF;

  IF _route_id IS NOT NULL THEN
    SELECT s.city INTO _route_city
    FROM public.routes r
    JOIN public.schools s ON s.id = r.school_id
    WHERE r.id = _route_id;
    IF NOT FOUND OR _route_city IS NULL THEN
      RETURN false;
    END IF;
    _target_cities := array_append(_target_cities, _route_city);
  END IF;

  IF EXISTS (
    SELECT 1
    FROM unnest(COALESCE(_driver_ids, ARRAY[]::uuid[])) AS requested(id)
    WHERE requested.id IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM public.drivers d WHERE d.id = requested.id AND d.city IS NOT NULL)
  ) OR EXISTS (
    SELECT 1
    FROM unnest(COALESCE(_supervisor_ids, ARRAY[]::uuid[])) AS requested(id)
    WHERE requested.id IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM public.supervisors s WHERE s.id = requested.id AND s.city IS NOT NULL)
  ) THEN
    RETURN false;
  END IF;

  SELECT COALESCE(array_agg(d.city) FILTER (WHERE d.city IS NOT NULL), ARRAY[]::text[])
    INTO _target_cities
  FROM public.drivers d
  WHERE d.id = ANY(COALESCE(_driver_ids, ARRAY[]::uuid[]));

  IF _route_id IS NOT NULL THEN
    _target_cities := array_append(_target_cities, _route_city);
  END IF;

  SELECT _target_cities || COALESCE(array_agg(s.city) FILTER (WHERE s.city IS NOT NULL), ARRAY[]::text[])
    INTO _target_cities
  FROM public.supervisors s
  WHERE s.id = ANY(COALESCE(_supervisor_ids, ARRAY[]::uuid[]));

  IF cardinality(_target_cities) = 0 THEN
    RETURN false;
  END IF;
  IF cardinality(_allowed_cities) = 0 THEN
    RETURN true;
  END IF;

  FOR _target_city IN SELECT DISTINCT city FROM unnest(_target_cities) AS target(city)
  LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM unnest(_allowed_cities) AS allowed(city)
      WHERE CASE
        WHEN lower(btrim(allowed.city)) LIKE '%cairo%' OR allowed.city LIKE '%القاهرة%' OR allowed.city LIKE '%قاهرة%' THEN 'cairo'
        WHEN lower(btrim(allowed.city)) LIKE '%giza%' OR allowed.city LIKE '%الجيزة%' OR allowed.city LIKE '%جيزة%' THEN 'giza'
        WHEN lower(btrim(allowed.city)) LIKE '%alexandria%' OR allowed.city LIKE '%الإسكندرية%' OR allowed.city LIKE '%اسكندرية%' THEN 'alexandria'
        ELSE lower(btrim(allowed.city))
      END = CASE
        WHEN lower(btrim(_target_city)) LIKE '%cairo%' OR _target_city LIKE '%القاهرة%' OR _target_city LIKE '%قاهرة%' THEN 'cairo'
        WHEN lower(btrim(_target_city)) LIKE '%giza%' OR _target_city LIKE '%الجيزة%' OR _target_city LIKE '%جيزة%' THEN 'giza'
        WHEN lower(btrim(_target_city)) LIKE '%alexandria%' OR _target_city LIKE '%الإسكندرية%' OR _target_city LIKE '%اسكندرية%' THEN 'alexandria'
        ELSE lower(btrim(_target_city))
      END
    ) THEN
      RETURN false;
    END IF;
  END LOOP;

  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.can_manage_school_payroll(uuid, uuid, uuid[], uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_school_payroll(uuid, uuid, uuid[], uuid[]) TO authenticated, service_role;

DROP POLICY IF EXISTS "Staff can manage advances" ON public.staff_advances;
CREATE POLICY "Finance and city operations can insert advances" ON public.staff_advances
  FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_school_payroll((select auth.uid()), NULL, ARRAY[driver_id], ARRAY[supervisor_id]));
CREATE POLICY "Finance and city operations can update advances" ON public.staff_advances
  FOR UPDATE TO authenticated
  USING (public.can_manage_school_payroll((select auth.uid()), NULL, ARRAY[driver_id], ARRAY[supervisor_id]))
  WITH CHECK (public.can_manage_school_payroll((select auth.uid()), NULL, ARRAY[driver_id], ARRAY[supervisor_id]));
CREATE POLICY "Finance and city operations can delete advances" ON public.staff_advances
  FOR DELETE TO authenticated
  USING (public.can_manage_school_payroll((select auth.uid()), NULL, ARRAY[driver_id], ARRAY[supervisor_id]));

DROP POLICY IF EXISTS "Staff can manage coverage" ON public.staff_coverage;
CREATE POLICY "Finance and city operations can insert coverage" ON public.staff_coverage
  FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_school_payroll((select auth.uid()), route_id, ARRAY[covered_driver_id, covering_driver_id], ARRAY[covered_supervisor_id, covering_supervisor_id]));
CREATE POLICY "Finance and city operations can update coverage" ON public.staff_coverage
  FOR UPDATE TO authenticated
  USING (public.can_manage_school_payroll((select auth.uid()), route_id, ARRAY[covered_driver_id, covering_driver_id], ARRAY[covered_supervisor_id, covering_supervisor_id]))
  WITH CHECK (public.can_manage_school_payroll((select auth.uid()), route_id, ARRAY[covered_driver_id, covering_driver_id], ARRAY[covered_supervisor_id, covering_supervisor_id]));
CREATE POLICY "Finance and city operations can delete coverage" ON public.staff_coverage
  FOR DELETE TO authenticated
  USING (public.can_manage_school_payroll((select auth.uid()), route_id, ARRAY[covered_driver_id, covering_driver_id], ARRAY[covered_supervisor_id, covering_supervisor_id]));

DROP POLICY IF EXISTS "Staff can manage monthly salaries" ON public.staff_monthly_salaries;
CREATE POLICY "Finance and city operations can insert salaries" ON public.staff_monthly_salaries
  FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_school_payroll((select auth.uid()), NULL, ARRAY[driver_id], ARRAY[supervisor_id]));
CREATE POLICY "Finance and city operations can update salaries" ON public.staff_monthly_salaries
  FOR UPDATE TO authenticated
  USING (public.can_manage_school_payroll((select auth.uid()), NULL, ARRAY[driver_id], ARRAY[supervisor_id]))
  WITH CHECK (public.can_manage_school_payroll((select auth.uid()), NULL, ARRAY[driver_id], ARRAY[supervisor_id]));
CREATE POLICY "Finance and city operations can delete salaries" ON public.staff_monthly_salaries
  FOR DELETE TO authenticated
  USING (public.can_manage_school_payroll((select auth.uid()), NULL, ARRAY[driver_id], ARRAY[supervisor_id]));

REVOKE INSERT ON TABLE public.contact_submissions FROM PUBLIC, anon, authenticated;
GRANT INSERT (name, email, subject, message) ON TABLE public.contact_submissions TO anon, authenticated;
ALTER POLICY "Anyone can submit contact form" ON public.contact_submissions
  TO anon, authenticated
  WITH CHECK (true);

ALTER TABLE public.company_accounts
  ADD COLUMN IF NOT EXISTS password_reset_requested_at timestamptz;
COMMENT ON COLUMN public.company_accounts.password_reset_requested_at IS 'Cooldown timestamp for public password-reset request notices';

CREATE OR REPLACE FUNCTION public.request_company_password_reset(_email text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  _account record;
BEGIN
  IF _email IS NULL OR length(btrim(_email)) > 254 OR position('@' IN _email) = 0 THEN
    RETURN;
  END IF;

  SELECT ca.id, ca.company_id, ca.is_active, ca.password_reset_requested_at
    INTO _account
  FROM public.company_accounts ca
  WHERE lower(ca.email) = lower(btrim(_email))
  ORDER BY ca.created_at
  LIMIT 1
  FOR UPDATE;

  IF NOT FOUND OR _account.is_active IS DISTINCT FROM true THEN
    RETURN;
  END IF;
  IF _account.password_reset_requested_at IS NOT NULL
     AND _account.password_reset_requested_at > now() - interval '15 minutes' THEN
    RETURN;
  END IF;

  UPDATE public.company_accounts
  SET password_reset_requested_at = now()
  WHERE id = _account.id;

  INSERT INTO public.company_notifications (
    company_id, notification_type, title, message, metadata
  ) VALUES (
    _account.company_id,
    'password_reset_request',
    'Unverified password reset request',
    'An unverified password reset request was submitted. Verify the requester’s identity before making any account changes.',
    jsonb_build_object('account_id', _account.id)
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.request_company_password_reset(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.request_company_password_reset(text) TO service_role;