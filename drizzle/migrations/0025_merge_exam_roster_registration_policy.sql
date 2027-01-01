DROP POLICY IF EXISTS registrations_select_assigned_exam_rosters ON public.registrations;
DROP POLICY IF EXISTS "Drivers can view registrations for their routes" ON public.registrations;
CREATE POLICY "Drivers can view registrations for their routes"
ON public.registrations
FOR SELECT TO authenticated
USING (
  public.is_driver_or_supervisor((select auth.uid()))
  AND (
    public.is_driver_registration((select auth.uid()), id)
    OR public.can_read_exam_registration((select auth.uid()), id)
  )
);