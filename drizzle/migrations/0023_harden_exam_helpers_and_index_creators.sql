CREATE INDEX IF NOT EXISTS exam_schedules_created_by_idx ON public.exam_schedules (created_by);
CREATE INDEX IF NOT EXISTS exam_temporary_lines_created_by_idx ON public.exam_temporary_lines (created_by);

CREATE OR REPLACE FUNCTION public.can_read_exam_registration(_user_id uuid, _registration_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $function$
  SELECT _user_id IS NOT NULL
    AND _user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.exam_run_students ers
      JOIN public.exam_line_runs elr ON elr.id = ers.run_id
      JOIN public.exam_temporary_lines etl ON etl.id = elr.line_id
      WHERE ers.registration_id = _registration_id
        AND (
          etl.driver_id = (select public.get_user_driver_id((select auth.uid())))
          OR etl.supervisor_id = (select public.get_user_supervisor_id((select auth.uid())))
        )
    )
$function$;
REVOKE ALL ON FUNCTION public.can_read_exam_registration(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_read_exam_registration(uuid, uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.validate_exam_schedule_exception() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.validate_exam_temporary_line_update() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.validate_exam_line_run() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.validate_exam_run_student() FROM PUBLIC, anon, authenticated;