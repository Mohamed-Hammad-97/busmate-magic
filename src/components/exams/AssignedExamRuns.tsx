import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { CalendarDays, Clock3, GraduationCap, Users } from "lucide-react";
import { driverPortalClient } from "@/lib/driverPortalClient";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchAllExamRows } from "@/lib/examQueries";

const db = driverPortalClient as any;

function cairoToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function dateLabel(date: string, isRtl: boolean) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(isRtl ? "ar-EG" : "en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export function AssignedExamRuns({ driverId, supervisorId }: { driverId?: string | null; supervisorId?: string | null }) {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  const today = cairoToday();
  const { data: runs = [], isLoading, error } = useQuery({
    queryKey: ["driver-assigned-exam-runs", driverId, supervisorId, today],
    enabled: !!(driverId || supervisorId),
    queryFn: async () => {
      return fetchAllExamRows((from, to) => db.from("exam_line_runs")
        .select(`
          id, run_date, departure_time,
          exam_temporary_lines!inner(id, name, start_date, duration_days, driver_id, supervisor_id,
            drivers(full_name, phone), supervisors(full_name, phone)),
          exam_run_students(id, registrations(id, student_name, grade, schools(name)))
        `)
        .gte("run_date", today)
        .order("run_date", { ascending: true })
        .order("departure_time", { ascending: true })
        .order("id")
        .range(from, to));
    },
    refetchInterval: 60_000,
  });

  if (!driverId && !supervisorId) return null;

  return (
    <section className="space-y-3" aria-label="Assigned exam departures">
      <div className="flex items-center gap-2"><GraduationCap className="h-5 w-5 text-primary" /><h2 className="text-lg font-bold">{isRtl ? "مغادرات الامتحانات" : "Exam departures"}</h2></div>
      {isLoading ? <Card><CardContent className="py-6 text-center text-sm text-muted-foreground">{isRtl ? "جارٍ تحميل مغادرات الامتحانات…" : "Loading assigned exam departures…"}</CardContent></Card>
        : error ? <Card className="border-destructive/40"><CardContent className="py-5 text-sm text-destructive">{isRtl ? "تعذر تحميل مغادرات الامتحانات المعيّنة. حاول مرة أخرى." : "Could not load assigned exam departures. Please try again."}</CardContent></Card>
          : runs.length === 0 ? <Card className="border-dashed"><CardContent className="py-6 text-center text-sm text-muted-foreground">{isRtl ? "لا توجد مغادرات امتحانات قادمة معيّنة لك." : "No upcoming exam departures assigned."}</CardContent></Card>
            : <div className="space-y-3">{runs.map((run: any) => {
              const line = Array.isArray(run.exam_temporary_lines) ? run.exam_temporary_lines[0] : run.exam_temporary_lines;
              const students = (run.exam_run_students || []).map((assignment: any) => Array.isArray(assignment.registrations) ? assignment.registrations[0] : assignment.registrations).filter(Boolean);
              return <Card key={run.id} className="overflow-hidden border-primary/15 shadow-sm">
                <div className="h-1 bg-primary" />
                <CardHeader className="pb-2"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><CardTitle className="truncate text-base">{line?.name || (isRtl ? "خط امتحانات" : "Exam line")}</CardTitle><p className="mt-1 text-sm text-muted-foreground">{driverId ? (isRtl ? "مهمة السائق" : "Driver assignment") : (isRtl ? "مهمة المشرف" : "Supervisor assignment")}</p></div><Badge variant="secondary">{students.length} {isRtl ? "طالباً" : "students"}</Badge></div></CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted/50 px-2.5 py-1.5"><CalendarDays className="h-4 w-4 text-primary" />{dateLabel(run.run_date, isRtl)}</span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted/50 px-2.5 py-1.5"><Clock3 className="h-4 w-4 text-primary" />{run.departure_time?.slice(0, 5)}</span>
                  </div>
                  <div className="border-t pt-3"><p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4 text-primary" />{isRtl ? "قائمة الطلاب" : "Student roster"}</p>
                    {students.length === 0 ? <p className="text-sm text-muted-foreground">{isRtl ? "لم تتم إضافة طلاب لهذه المغادرة بعد." : "No students added to this departure yet."}</p> : <div className="space-y-1.5">{students.map((student: any) => {
                      const school = Array.isArray(student.schools) ? student.schools[0] : student.schools;
                      return <div key={student.id} className="flex items-center justify-between gap-3 rounded-lg bg-muted/35 px-3 py-2"><span className="min-w-0 truncate text-sm font-medium">{student.student_name}</span><span className="shrink-0 text-xs text-muted-foreground">{school?.name} · {student.grade}</span></div>;
                    })}</div>}
                  </div>
                </CardContent>
              </Card>;
            })}</div>}
    </section>
  );
}