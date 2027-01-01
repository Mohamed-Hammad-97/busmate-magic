import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { isEligibleExamRegistration, getTemporaryLineEndDate, isRunWithinTemporaryLine } from "@/lib/examPlanning";
import { useCity } from "@/contexts/CityContext";
import { matchesCity } from "@/lib/cityMatch";
import { fetchAllExamRows } from "@/lib/examQueries";

const db = supabase as any;
type LineForm = { name: string; startDate: string; duration: string; driverId: string; supervisorId: string; notes: string };
const emptyLineForm = (): LineForm => ({ name: "", startDate: "", duration: "1", driverId: "", supervisorId: "", notes: "" });

async function loadActiveRegistrations() {
  return fetchAllExamRows((from, to) => db.from("registrations")
      .select("id, student_name, school_id, grade, status, schools(name, city)")
      .in("status", ["pending_fees", "complete"]).order("student_name").order("id")
      .range(from, to));
}

function showDate(value: string, isRtl: boolean) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(isRtl ? "ar-EG" : "en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export function TemporaryExamLinesTab({ isRtl }: { isRtl: boolean }) {
  const qc = useQueryClient();
  const { selectedCity } = useCity();
  const [form, setForm] = useState<LineForm>(emptyLineForm());
  const [editing, setEditing] = useState<any>(null);
  const [runsLine, setRunsLine] = useState<any>(null);
  const [runDate, setRunDate] = useState("");
  const [runTime, setRunTime] = useState("");
  const [rosterRun, setRosterRun] = useState<any>(null);
  const [studentSearch, setStudentSearch] = useState("");

  const { data: allDrivers = [] } = useQuery({
    queryKey: ["exam-line-drivers"],
    queryFn: async () => {
      const { data, error } = await db.from("drivers").select("id, full_name, phone, city, belongs_to, is_active").eq("is_active", true).in("belongs_to", ["school", "both"]).order("full_name");
      if (error) throw error;
      return data || [];
    },
  });
  const { data: allSupervisors = [] } = useQuery({
    queryKey: ["exam-line-supervisors"],
    queryFn: async () => {
      const { data, error } = await db.from("supervisors").select("id, full_name, phone, city, belongs_to, is_active").eq("is_active", true).in("belongs_to", ["school", "both"]).order("full_name");
      if (error) throw error;
      return data || [];
    },
  });
  const drivers = useMemo(() => allDrivers.filter((driver: any) => matchesCity(driver.city, selectedCity)), [allDrivers, selectedCity]);
  const supervisors = useMemo(() => allSupervisors.filter((supervisor: any) => matchesCity(supervisor.city, selectedCity)), [allSupervisors, selectedCity]);
  const { data: lines = [], isLoading, error: linesError } = useQuery({
    queryKey: ["exam-temporary-lines"],
    queryFn: async () => {
      return fetchAllExamRows((from, to) => db.from("exam_temporary_lines").select("*").order("start_date", { ascending: false }).order("id").range(from, to));
    },
  });
  const { data: runsData = [], isLoading: loadingRuns } = useQuery({
    queryKey: ["exam-line-runs", runsLine?.id],
    enabled: !!runsLine,
    queryFn: async () => {
      const data: any[] = await fetchAllExamRows((from, to) => db.from("exam_line_runs").select("*").eq("line_id", runsLine.id).order("run_date").order("departure_time").order("id").range(from, to));
      if (!data.length) return [];
      const ids = data.map((run: any) => run.id);
      const assignments: any[] = await fetchAllExamRows((from, to) => db.from("exam_run_students")
        .select("run_id, exam_line_runs!inner(line_id)").eq("exam_line_runs.line_id", runsLine.id).order("id").range(from, to));
      const counts = assignments.reduce((result: Record<string, number>, row: any) => {
        result[row.run_id] = (result[row.run_id] || 0) + 1;
        return result;
      }, {});
      return data.map((run: any) => ({ ...run, student_count: counts[run.id] || 0 }));
    },
  });

  const saveLine = useMutation({
    mutationFn: async () => {
      const days = Number(form.duration);
      if (!Number.isInteger(days) || days < 1 || !getTemporaryLineEndDate(form.startDate, days)) throw new Error(isRtl ? "أدخل مدة صحيحة" : "Enter a valid duration");
      const payload = {
        name: form.name.trim(), start_date: form.startDate, duration_days: days,
        driver_id: form.driverId || null, supervisor_id: form.supervisorId || null,
        notes: form.notes.trim() || null, is_active: true,
      };
      const result = editing
        ? await db.from("exam_temporary_lines").update(payload).eq("id", editing.id)
        : await db.from("exam_temporary_lines").insert(payload);
      if (result.error) throw result.error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exam-temporary-lines"] });
      setEditing(null); setForm(emptyLineForm());
      toast.success(isRtl ? "تم حفظ الخط المؤقت" : "Temporary line saved");
    },
    onError: (error: any) => toast.error(error.message || (isRtl ? "تعذر حفظ الخط" : "Could not save line")),
  });
  const deleteLine = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.from("exam_temporary_lines").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["exam-temporary-lines"] }); toast.success(isRtl ? "تم حذف الخط" : "Temporary line deleted"); },
    onError: (error: any) => toast.error(error.message),
  });
  const createRun = useMutation({
    mutationFn: async () => {
      if (!runsLine || !isRunWithinTemporaryLine(runsLine.start_date, runsLine.duration_days, runDate)) {
        throw new Error(isRtl ? "تاريخ المغادرة خارج مدة الخط" : "Departure date is outside this line's duration");
      }
      const { error } = await db.from("exam_line_runs").insert({ line_id: runsLine.id, run_date: runDate, departure_time: runTime });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["exam-line-runs", runsLine?.id] }); setRunTime(""); toast.success(isRtl ? "تمت إضافة المغادرة" : "Departure added"); },
    onError: (error: any) => toast.error(error.message),
  });
  const deleteRun = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.from("exam_line_runs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["exam-line-runs", runsLine?.id] }); toast.success(isRtl ? "تم حذف المغادرة" : "Departure removed"); },
    onError: (error: any) => toast.error(error.message),
  });

  const { data: rosterData, isLoading: loadingRoster, error: rosterError } = useQuery({
    queryKey: ["exam-run-roster", rosterRun?.id, selectedCity],
    enabled: !!rosterRun,
    queryFn: async () => {
      const [registrations, assignments] = await Promise.all([
        loadActiveRegistrations(),
        fetchAllExamRows((from, to) => db.from("exam_run_students").select("id, registration_id").eq("run_id", rosterRun.id).order("id").range(from, to)),
      ]);
      return { registrations, assignments };
    },
  });
  const assignedByRegistration = useMemo(() => new Map((rosterData?.assignments || []).map((a: any) => [a.registration_id, a])), [rosterData]);
  const visibleStudents = useMemo(() => {
    const q = studentSearch.trim().toLocaleLowerCase();
    return (rosterData?.registrations || []).filter((r: any) => isEligibleExamRegistration(r))
      .filter((r: any) => matchesCity(r.schools?.city, selectedCity))
      .filter((r: any) => !q || `${r.student_name} ${r.grade} ${r.schools?.name}`.toLocaleLowerCase().includes(q));
  }, [rosterData, selectedCity, studentSearch]);
  const changeRoster = useMutation({
    mutationFn: async ({ registrationId, assignment, included }: { registrationId: string; assignment: any; included: boolean }) => {
      if (included) {
        const { error } = await db.from("exam_run_students").insert({ run_id: rosterRun.id, registration_id: registrationId });
        if (error) throw error;
      } else if (assignment) {
        const { error } = await db.from("exam_run_students").delete().eq("id", assignment.id);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exam-run-roster", rosterRun?.id, selectedCity] });
      qc.invalidateQueries({ queryKey: ["exam-line-runs", runsLine?.id] });
    },
    onError: (error: any) => toast.error(error.message),
  });

  const startEditing = (line: any) => {
    setEditing(line);
    setForm({ name: line.name, startDate: line.start_date, duration: String(line.duration_days), driverId: line.driver_id || "", supervisorId: line.supervisor_id || "", notes: line.notes || "" });
  };
  const openRuns = (line: any) => { setRunsLine(line); setRunDate(line.start_date); setRunTime(""); };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">{isRtl ? "الخطوط المؤقتة للامتحانات" : "Temporary exam lines"}</h2>
        <p className="text-sm text-muted-foreground">{isRtl ? "الخط الواحد يمكن أن يخدم أكثر من مدرسة، ولكل مغادرة قائمة طلاب مستقلة." : "One temporary line can serve multiple schools; every departure has its own student roster."}</p>
      </div>

      <Card className="border-primary/20 shadow-sm">
        <CardHeader className="pb-3"><CardTitle className="text-base">{editing ? (isRtl ? "تعديل الخط" : "Edit temporary line") : (isRtl ? "إنشاء خط مؤقت" : "Create a temporary line")}</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5"><Label>{isRtl ? "اسم الخط" : "Line name"}</Label><Input value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} placeholder={isRtl ? "خط امتحانات صباحي" : "Morning exam line"} /></div>
          <div className="space-y-1.5"><Label>{isRtl ? "تاريخ البداية" : "Start date"}</Label><Input type="date" value={form.startDate} onChange={(e) => setForm((v) => ({ ...v, startDate: e.target.value }))} /></div>
          <div className="space-y-1.5"><Label>{isRtl ? "المدة بالأيام" : "Duration in days"}</Label><Input type="number" min="1" step="1" value={form.duration} onChange={(e) => setForm((v) => ({ ...v, duration: e.target.value }))} /></div>
          <div className="space-y-1.5"><Label>{isRtl ? "السائق" : "Driver"}</Label><Select value={form.driverId} onValueChange={(driverId) => setForm((v) => ({ ...v, driverId }))}><SelectTrigger><SelectValue placeholder={isRtl ? "اختر السائق" : "Choose driver"} /></SelectTrigger><SelectContent>{drivers.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.full_name}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-1.5"><Label>{isRtl ? "المشرف" : "Supervisor"}</Label><Select value={form.supervisorId} onValueChange={(supervisorId) => setForm((v) => ({ ...v, supervisorId }))}><SelectTrigger><SelectValue placeholder={isRtl ? "اختر المشرف" : "Choose supervisor"} /></SelectTrigger><SelectContent>{supervisors.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-1.5"><Label>{isRtl ? "ملاحظات" : "Notes"}</Label><Input value={form.notes} onChange={(e) => setForm((v) => ({ ...v, notes: e.target.value }))} /></div>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
            <Button className="gap-2" disabled={!form.name.trim() || !form.startDate || !form.driverId || !form.supervisorId || !getTemporaryLineEndDate(form.startDate, Number(form.duration)) || saveLine.isPending} onClick={() => saveLine.mutate()}><Plus className="h-4 w-4" />{saveLine.isPending ? (isRtl ? "جارٍ الحفظ…" : "Saving…") : (editing ? (isRtl ? "حفظ التعديلات" : "Save changes") : (isRtl ? "إنشاء الخط" : "Create line"))}</Button>
            {editing && <Button variant="ghost" onClick={() => { setEditing(null); setForm(emptyLineForm()); }}>{isRtl ? "إلغاء" : "Cancel"}</Button>}
          </div>
        </CardContent>
      </Card>

      {linesError && <Card className="border-destructive/40"><CardContent className="py-5 text-sm text-destructive">{isRtl ? "تعذر تحميل الخطوط المؤقتة" : "Could not load temporary lines"}</CardContent></Card>}
      {isLoading ? <Card><CardContent className="py-8 text-center text-muted-foreground">{isRtl ? "جارٍ التحميل…" : "Loading…"}</CardContent></Card> : lines.length === 0 ? <Card className="border-dashed"><CardContent className="py-10 text-center text-muted-foreground">{isRtl ? "لم يتم إنشاء خطوط مؤقتة بعد" : "No temporary exam lines yet"}</CardContent></Card> : <div className="grid gap-3 xl:grid-cols-2">
        {lines.map((line: any) => {
          const driver = allDrivers.find((d: any) => d.id === line.driver_id);
          const supervisor = allSupervisors.find((s: any) => s.id === line.supervisor_id);
          if (selectedCity !== "all" && !matchesCity(driver?.city, selectedCity) && !matchesCity(supervisor?.city, selectedCity)) return null;
          const endDate = getTemporaryLineEndDate(line.start_date, line.duration_days);
          return <Card key={line.id} className="overflow-hidden shadow-sm">
            <div className="h-1 bg-primary/80" />
            <CardHeader className="pb-3"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><CardTitle className="truncate text-base">{line.name}</CardTitle><p className="mt-1 text-sm text-muted-foreground">{showDate(line.start_date, isRtl)} – {endDate ? showDate(endDate, isRtl) : ""}</p></div><Badge variant="secondary">{line.duration_days} {isRtl ? "يوم" : line.duration_days === 1 ? "day" : "days"}</Badge></div></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg bg-muted/50 p-2 text-sm"><span className="text-muted-foreground">{isRtl ? "السائق: " : "Driver: "}</span>{driver?.full_name || (isRtl ? "غير معيّن" : "Not assigned")}</div>
                <div className="rounded-lg bg-muted/50 p-2 text-sm"><span className="text-muted-foreground">{isRtl ? "المشرف: " : "Supervisor: "}</span>{supervisor?.full_name || (isRtl ? "غير معيّن" : "Not assigned")}</div>
              </div>
              {line.notes && <p className="text-sm text-muted-foreground">{line.notes}</p>}
              <div className="flex flex-wrap gap-2 border-t pt-3">
                <Button size="sm" className="gap-2" onClick={() => openRuns(line)}><CalendarDays className="h-4 w-4" />{isRtl ? "المغادرات والقوائم" : "Departures & rosters"}</Button>
                <Button size="sm" variant="outline" className="gap-2" onClick={() => startEditing(line)}><Pencil className="h-4 w-4" />{isRtl ? "تعديل" : "Edit"}</Button>
                <Button size="sm" variant="ghost" aria-label={isRtl ? "حذف الخط المؤقت" : "Delete temporary line"} onClick={() => window.confirm(isRtl ? "حذف الخط ومغادراته وقوائم طلابه؟" : "Delete this line, its departures, and their rosters?") && deleteLine.mutate(line.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            </CardContent>
          </Card>;
        })}
      </div>}

      <Dialog open={!!runsLine} onOpenChange={(open) => { if (!open) setRunsLine(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>{isRtl ? "مواعيد المغادرة وقوائم الطلاب" : "Departures & student rosters"}{runsLine ? ` · ${runsLine.name}` : ""}</DialogTitle></DialogHeader>
          {runsLine && <div className="space-y-4">
            <div className="rounded-xl bg-muted/40 p-3 text-sm text-muted-foreground">{isRtl ? "مدة الخط" : "Line duration"}: {showDate(runsLine.start_date, isRtl)} – {showDate(getTemporaryLineEndDate(runsLine.start_date, runsLine.duration_days) || runsLine.start_date, isRtl)}. {isRtl ? "يمكن إضافة أكثر من مغادرة في اليوم، ولكل واحدة قائمة مستقلة." : "Add multiple departures per day; each has its own roster."}</div>
            <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <div className="space-y-1.5"><Label>{isRtl ? "تاريخ المغادرة" : "Departure date"}</Label><Input type="date" min={runsLine.start_date} max={getTemporaryLineEndDate(runsLine.start_date, runsLine.duration_days) || undefined} value={runDate} onChange={(e) => setRunDate(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>{isRtl ? "وقت المغادرة" : "Departure time"}</Label><Input type="time" value={runTime} onChange={(e) => setRunTime(e.target.value)} /></div>
              <Button className="gap-2" disabled={!runDate || !runTime || !isRunWithinTemporaryLine(runsLine.start_date, runsLine.duration_days, runDate) || createRun.isPending} onClick={() => createRun.mutate()}><Plus className="h-4 w-4" />{isRtl ? "إضافة" : "Add run"}</Button>
            </div>
            {loadingRuns ? <p className="py-4 text-center text-muted-foreground">{isRtl ? "جارٍ تحميل المغادرات…" : "Loading departures…"}</p> : runsData.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">{isRtl ? "لا توجد مغادرات بعد" : "No departures yet"}</p> : <div className="space-y-2">
              {runsData.map((run: any) => <div key={run.id} className="flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1"><p className="font-semibold">{showDate(run.run_date, isRtl)} · {run.departure_time?.slice(0, 5)}</p><p className="text-xs text-muted-foreground">{run.student_count} {isRtl ? "طالباً في هذه المغادرة" : run.student_count === 1 ? "student on this run" : "students on this run"}</p></div>
                <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" className="gap-2" onClick={() => { setRosterRun(run); setStudentSearch(""); }}><Users className="h-4 w-4" />{isRtl ? "قائمة الطلاب" : "Roster"}</Button><Button size="icon" variant="ghost" aria-label={isRtl ? "حذف المغادرة" : "Delete departure"} onClick={() => window.confirm(isRtl ? "حذف هذه المغادرة وقائمتها؟" : "Delete this departure and its roster?") && deleteRun.mutate(run.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
              </div>)}
            </div>}
          </div>}
        </DialogContent>
      </Dialog>

      <Dialog open={!!rosterRun} onOpenChange={(open) => { if (!open) setRosterRun(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>{isRtl ? "قائمة طلاب المغادرة" : "Departure student roster"}{rosterRun ? ` · ${showDate(rosterRun.run_date, isRtl)} ${rosterRun.departure_time?.slice(0, 5)}` : ""}</DialogTitle></DialogHeader>
          <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" value={studentSearch} onChange={(e) => setStudentSearch(e.target.value)} placeholder={isRtl ? "ابحث بالاسم أو المدرسة أو الصف" : "Search student, school, or grade"} /></div>
          <div className="max-h-[58vh] space-y-2 overflow-y-auto pr-1">
            {rosterError ? <p className="py-8 text-center text-sm text-destructive">{isRtl ? "تعذر تحميل قائمة الطلاب" : "Could not load students"}</p> : loadingRoster ? <p className="py-8 text-center text-muted-foreground">{isRtl ? "جارٍ تحميل الطلاب…" : "Loading students…"}</p> : visibleStudents.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">{isRtl ? "لا يوجد طلاب" : "No students found"}</p> : visibleStudents.map((student: any) => {
              const assignment = assignedByRegistration.get(student.id) as any;
              return <label key={student.id} className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 hover:bg-muted/40">
                <Checkbox checked={!!assignment} disabled={changeRoster.isPending} onCheckedChange={(checked) => changeRoster.mutate({ registrationId: student.id, assignment, included: checked === true })} />
                <div className="min-w-0 flex-1"><p className="truncate font-medium">{student.student_name}</p><p className="truncate text-xs text-muted-foreground">{student.schools?.name} · {isRtl ? "الصف" : "Grade"} {student.grade}</p></div>
                {assignment && <Badge>{isRtl ? "مضاف" : "Added"}</Badge>}
              </label>;
            })}
          </div>
          <p className="text-xs text-muted-foreground">{isRtl ? "يمكن ضم طلاب من مدارس وصفوف مختلفة. التعديل هنا يخص هذه المغادرة فقط." : "Students can come from different schools and grades. Changes apply to this departure only."}</p>
        </DialogContent>
      </Dialog>
    </div>
  );
}