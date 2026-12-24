# Exam timetable and temporary transport

## Goal

Add an Exams section in the employee sidebar for school exam schedules and temporary exam transport. It must handle students from multiple schools, repeated departures on the same day, and short-lived lines without changing regular school routes.

## Workflow

1. **Enter exam schedules.** School Operations staff choose a school and grade, then add exam dates and times. A schedule is automatically associated with active registrations matching that school and grade. Staff can include or exclude individual students as exceptions, and the matching schedule appears in each registration's details.
2. **Plan transport by day.** Operations staff select a date and see the relevant exam sessions and students together, including students from different schools. They can create a temporary line for a chosen start date and number of days, then assign its driver and supervisor.
3. **Create departures and rosters.** A temporary line can be reused for multiple departures, including multiple times on one day. Each departure is its own run with an independently editable student list; staff can add or remove students from each run.
4. **Show assigned work to staff.** The assigned driver and supervisor can view the temporary line, its departure times, the participating schools, and each run's student list in their portal. Existing regular routes and their trip behavior remain unchanged.

## Access and safeguards

- Add a top-level **Exams** sidebar entry for School Operations employees and super admins.
- Only School Operations and super admins can create or edit exam schedules, temporary lines, runs, and rosters.
- Drivers and supervisors can read only the exam lines assigned to them and the associated run rosters.
- Use active, route-assignable registrations for automatic matching; cancelled and archived registrations are not eligible. Apply individual include/exclude exceptions without changing the student's regular registration or route.
- Keep exam transport separate from regular routes: the existing route setup requires one school per route and filters its student assignment list to that school, while exam lines must support multiple schools.

## Technical details

- Add an employee route/page and sidebar navigation entry for Exams, protected for School Operations and super admins.
- Add tables for school/grade exam timetable entries, per-registration schedule exceptions, temporary line headers, dated/time-specific runs, and run-to-registration assignments. A line stores its start date, chosen duration, driver, and supervisor; each run stores its own date/time and roster.
- Match timetable entries to registrations by school and grade, using the existing assignable registration states (`pending_fees` and `complete`) and excluding cancelled/archived records. Persist only explicit student exceptions and run assignments, so newly eligible matching registrations can receive the timetable without copying the whole schedule onto every registration row.
- Add indexes for school, grade, exam date, line/run relationships, assigned staff, and registration references. Add row-level access rules for Operations Schools management and assigned driver/supervisor reads; do not broaden access to other employee departments.
- Add tests for school/grade matching, excluded and included students, multi-school run rosters, multiple runs on one date, and temporary-line duration boundaries. Verify the employee schedule flow and assigned driver/supervisor views in the preview.