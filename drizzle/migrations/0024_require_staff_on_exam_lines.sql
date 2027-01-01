CREATE OR REPLACE FUNCTION public.validate_exam_temporary_line_staff()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF NEW.driver_id IS NULL OR NEW.supervisor_id IS NULL THEN
    RAISE EXCEPTION 'A driver and supervisor are required for an exam temporary line';
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER validate_exam_temporary_line_staff_before_write
BEFORE INSERT OR UPDATE OF driver_id, supervisor_id ON public.exam_temporary_lines
FOR EACH ROW EXECUTE FUNCTION public.validate_exam_temporary_line_staff();
REVOKE ALL ON FUNCTION public.validate_exam_temporary_line_staff() FROM PUBLIC, anon, authenticated;