CREATE TABLE public.exam_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  grade text NOT NULL,
  exam_name text NOT NULL,
  exam_date date NOT NULL,
  exam_time time without time zone NOT NULL,
  notes text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX exam_schedules_school_grade_date_idx ON public.exam_schedules (school_id, grade, exam_date);
CREATE TRIGGER update_exam_schedules_updated_at BEFORE UPDATE ON public.exam_schedules FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.exam_schedule_student_exceptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id uuid NOT NULL REFERENCES public.exam_schedules(id) ON DELETE CASCADE,
  registration_id uuid NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
  included boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (schedule_id, registration_id)
);
CREATE INDEX exam_schedule_student_exceptions_registration_idx ON public.exam_schedule_student_exceptions (registration_id);

CREATE TABLE public.exam_temporary_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  start_date date NOT NULL,
  duration_days integer NOT NULL DEFAULT 1 CHECK (duration_days > 0),
  driver_id uuid REFERENCES public.drivers(id) ON DELETE SET NULL,
  supervisor_id uuid REFERENCES public.supervisors(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  notes text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX exam_temporary_lines_driver_idx ON public.exam_temporary_lines (driver_id);
CREATE INDEX exam_temporary_lines_supervisor_idx ON public.exam_temporary_lines (supervisor_id);
CREATE TRIGGER update_exam_temporary_lines_updated_at BEFORE UPDATE ON public.exam_temporary_lines FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.exam_line_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  line_id uuid NOT NULL REFERENCES public.exam_temporary_lines(id) ON DELETE CASCADE,
  run_date date NOT NULL,
  departure_time time without time zone NOT NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (line_id, run_date, departure_time)
);
CREATE INDEX exam_line_runs_line_date_time_idx ON public.exam_line_runs (line_id, run_date, departure_time);

CREATE TABLE public.exam_run_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id uuid NOT NULL REFERENCES public.exam_line_runs(id) ON DELETE CASCADE,
  registration_id uuid NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (run_id, registration_id)
);
CREATE INDEX exam_run_students_registration_idx ON public.exam_run_students (registration_id);

CREATE OR REPLACE FUNCTION public.can_read_exam_registration(_user_id uuid, _registration_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT _user_id IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.exam_run_students ers
    JOIN public.exam_line_runs elr ON elr.id = ers.run_id
    JOIN public.exam_temporary_lines etl ON etl.id = elr.line_id
    WHERE ers.registration_id = _registration_id
      AND (
        etl.driver_id = public.get_user_driver_id(_user_id)
        OR etl.supervisor_id = public.get_user_supervisor_id(_user_id)
      )
  )
$function$;
REVOKE ALL ON FUNCTION public.can_read_exam_registration(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_read_exam_registration(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.validate_exam_schedule_exception()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.registrations r
    WHERE r.id = NEW.registration_id
      AND r.status IN ('pending_fees'::public.registration_status, 'complete'::public.registration_status)
  ) THEN
    RAISE EXCEPTION 'Only active registrations can be included in or excluded from an exam schedule';
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER validate_exam_schedule_exception_before_write
BEFORE INSERT OR UPDATE ON public.exam_schedule_student_exceptions
FOR EACH ROW EXECUTE FUNCTION public.validate_exam_schedule_exception();

CREATE OR REPLACE FUNCTION public.validate_exam_temporary_line_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.exam_line_runs elr
    WHERE elr.line_id = NEW.id
      AND (elr.run_date < NEW.start_date OR elr.run_date >= NEW.start_date + NEW.duration_days)
  ) THEN
    RAISE EXCEPTION 'Temporary line dates cannot exclude an existing departure';
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER validate_exam_temporary_line_update_before_write
BEFORE UPDATE OF start_date, duration_days ON public.exam_temporary_lines
FOR EACH ROW EXECUTE FUNCTION public.validate_exam_temporary_line_update();

CREATE OR REPLACE FUNCTION public.validate_exam_line_run()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  line_start date;
  line_days integer;
BEGIN
  SELECT start_date, duration_days INTO line_start, line_days
  FROM public.exam_temporary_lines WHERE id = NEW.line_id;
  IF NOT FOUND OR NEW.run_date < line_start OR NEW.run_date >= line_start + line_days THEN
    RAISE EXCEPTION 'Exam run date must be within the temporary line duration';
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER validate_exam_line_run_before_write
BEFORE INSERT OR UPDATE ON public.exam_line_runs
FOR EACH ROW EXECUTE FUNCTION public.validate_exam_line_run();

CREATE OR REPLACE FUNCTION public.validate_exam_run_student()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.registrations r
    WHERE r.id = NEW.registration_id
      AND r.status IN ('pending_fees'::public.registration_status, 'complete'::public.registration_status)
  ) THEN
    RAISE EXCEPTION 'Only active registrations can be added to an exam run';
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER validate_exam_run_student_before_write
BEFORE INSERT OR UPDATE ON public.exam_run_students
FOR EACH ROW EXECUTE FUNCTION public.validate_exam_run_student();

ALTER TABLE public.exam_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_schedule_student_exceptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_temporary_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_line_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_run_students ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.exam_schedules TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exam_schedule_student_exceptions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exam_temporary_lines TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exam_line_runs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exam_run_students TO authenticated;

CREATE POLICY exam_schedules_select_operations ON public.exam_schedules
FOR SELECT TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_schedules_insert_operations ON public.exam_schedules
FOR INSERT TO authenticated
WITH CHECK (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_schedules_update_operations ON public.exam_schedules
FOR UPDATE TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department))
WITH CHECK (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_schedules_delete_operations ON public.exam_schedules
FOR DELETE TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department));

CREATE POLICY exam_schedule_exceptions_select_operations ON public.exam_schedule_student_exceptions
FOR SELECT TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_schedule_exceptions_insert_operations ON public.exam_schedule_student_exceptions
FOR INSERT TO authenticated
WITH CHECK (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_schedule_exceptions_update_operations ON public.exam_schedule_student_exceptions
FOR UPDATE TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department))
WITH CHECK (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_schedule_exceptions_delete_operations ON public.exam_schedule_student_exceptions
FOR DELETE TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department));

CREATE POLICY exam_temporary_lines_select_assigned_or_operations ON public.exam_temporary_lines
FOR SELECT TO authenticated
USING (
  public.has_department((select auth.uid()), 'operations'::public.department)
  OR driver_id = (select public.get_user_driver_id((select auth.uid())))
  OR supervisor_id = (select public.get_user_supervisor_id((select auth.uid())))
);
CREATE POLICY exam_temporary_lines_insert_operations ON public.exam_temporary_lines
FOR INSERT TO authenticated
WITH CHECK (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_temporary_lines_update_operations ON public.exam_temporary_lines
FOR UPDATE TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department))
WITH CHECK (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_temporary_lines_delete_operations ON public.exam_temporary_lines
FOR DELETE TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department));

CREATE POLICY exam_line_runs_select_assigned_or_operations ON public.exam_line_runs
FOR SELECT TO authenticated
USING (
  public.has_department((select auth.uid()), 'operations'::public.department)
  OR EXISTS (
    SELECT 1 FROM public.exam_temporary_lines etl
    WHERE etl.id = line_id
      AND (
        etl.driver_id = (select public.get_user_driver_id((select auth.uid())))
        OR etl.supervisor_id = (select public.get_user_supervisor_id((select auth.uid())))
      )
  )
);
CREATE POLICY exam_line_runs_insert_operations ON public.exam_line_runs
FOR INSERT TO authenticated
WITH CHECK (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_line_runs_update_operations ON public.exam_line_runs
FOR UPDATE TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department))
WITH CHECK (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_line_runs_delete_operations ON public.exam_line_runs
FOR DELETE TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department));

CREATE POLICY exam_run_students_select_assigned_or_operations ON public.exam_run_students
FOR SELECT TO authenticated
USING (
  public.has_department((select auth.uid()), 'operations'::public.department)
  OR EXISTS (
    SELECT 1 FROM public.exam_line_runs elr
    JOIN public.exam_temporary_lines etl ON etl.id = elr.line_id
    WHERE elr.id = run_id
      AND (
        etl.driver_id = (select public.get_user_driver_id((select auth.uid())))
        OR etl.supervisor_id = (select public.get_user_supervisor_id((select auth.uid())))
      )
  )
);
CREATE POLICY exam_run_students_insert_operations ON public.exam_run_students
FOR INSERT TO authenticated
WITH CHECK (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_run_students_update_operations ON public.exam_run_students
FOR UPDATE TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department))
WITH CHECK (public.has_department((select auth.uid()), 'operations'::public.department));
CREATE POLICY exam_run_students_delete_operations ON public.exam_run_students
FOR DELETE TO authenticated
USING (public.has_department((select auth.uid()), 'operations'::public.department));

CREATE POLICY registrations_select_assigned_exam_rosters ON public.registrations
FOR SELECT TO authenticated
USING (public.can_read_exam_registration((select auth.uid()), id));