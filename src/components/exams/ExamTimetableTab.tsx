import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Clock3, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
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
import { isEligibleExamRegistration, isExamStudentIncluded } from "@/lib/examPlanning";
import { useCity } from "@/contexts/CityContext";
import { matchesCity } from "@/lib/cityMatch";
import { fetchAllExamRows } from "@/lib/examQueries";

const db = supabase as any;
type ExamForm = { schoolId: string; grade: string; name: string; date: string; time: string; notes: string };
const emptyForm = (): ExamForm => ({ schoolId: "", grade: "", name: "", date: "", time: "", notes: "" });

async function loadAllActiveRegistrations() {
  return fetchAllExamRows((from, to) => db.from("registrations")
      .select("id, student_name, school_id, grade, status, schools(name, city)")
      .in("status", ["pending_fees", "complete"])
      .order("student_name")
      .order("id")
      .range(from, to));
}

function displayDate(value: string, isRtl: boolean) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(isRtl ? "ar-EG" : "en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
}

export function ExamTimetableTab({ isRtl }: { isRtl: boolean }) {
  const qc = useQueryClient();
  const { selectedCity } = useCity();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [studentsOpen, setStudentsOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [selectedSchedule, setSelectedSchedule] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<ExamForm>(emptyForm());

  const { data: schools = [], isLoading: loadingSchools } = useQuery({
    queryKey: ["exam-active-schools", selectedCity],
    queryFn: async () => {
      const { data, error } = await db.from("schools").select("id, name, city").eq("is_active", true).order("name");
      if (error) throw error;
      return data || [];
    },
  });
  const visibleSchools = useMemo(() => schools.filter((school: any) => matchesCity(school.city, selectedCity)), [schools, selectedCity]);

  const { data: schedules = [], isLoading, error: scheduleError } = useQuery({
    queryKey: ["exam-schedules"],
    queryFn: async () => {
      return fetchAllExamRows((from, to) => db.from("exam_schedules")
        .select("*, schools(id, name, city)")
        .order("exam_date", { ascending: true }).order("exam_time", { ascending: true }).order("id")
        .range(from, to));
    },
  });
  const visibleSchedules = useMemo(() => schedules.filter((schedule: any) => matchesCity(schedule.schools?.city, selectedCity)), [schedules, selectedCity]);

  const saveSchedule = useMutation({
    mutationFn: async () => {
      const payload = {
        school_id: form.schoolId,
        grade: form.grade.trim(),
        exam_name: form.name.trim(),
        exam_date: form.date,
        exam_time: form.time,
        notes: form.notes.trim() || null,
      };
      const result = editing
        ? await db.from("exam_schedules").update(payload).eq("id", editing.id)
        : await db.from("exam_schedules").insert(payload);
      if (result.error) throw result.error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exam-schedules"] });
      setDialogOpen(false);
      setEditing(null);
      setForm(emptyForm());
      toast.success(isRtl ? "تم حفظ موعد الامتحان" : "Exam timetable saved");
    },
    onError: (error: any) => toast.error(error.message || (isRtl ? "تعذر حفظ الموعد" : "Could not save the exam")),
  });

  const deleteSchedule = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.from("exam_schedules").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exam-schedules"] });
      toast.success(isRtl ? "تم حذف الموعد" : "Exam removed");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const openNew = () => { setEditing(null); setForm(emptyForm()); setDialogOpen(true); };
  const openEdit = (schedule: any) => {
    setEditing(schedule);
    setForm({ schoolId: schedule.school_id, grade: schedule.grade, name: schedule.exam_name, date: schedule.exam_date, time: schedule.exam_time?.slice(0, 5) || "", notes: schedule.notes || "" });
    setDialogOpen(true);
  };
  const openStudents = (schedule: any) => { setSelectedSchedule(schedule); setSearch(""); setStudentsOpen(true); };

  const { data: studentData, isLoading: loadingStudents } = useQuery({
    queryKey: ["exam-schedule-students", selectedSchedule?.id, selectedCity],
    enabled: studentsOpen && !!selectedSchedule,
    queryFn: async () => {
      const [registrations, exceptionRows] = await Promise.all([
        loadAllActiveRegistrations(),
        fetchAllExamRows((from, to) => db.from("exam_schedule_student_exceptions").select("id, registration_id, included").eq("schedule_id", selectedSchedule.id).order("id").range(from, to)),
      ]);
      const exceptions = new Map(exceptionRows.map((row: any) => [row.registration_id, row]));
      return { registrations, exceptions };
    },
  });

  const visibleRegistrations = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    const schedule = selectedSchedule;
    if (!schedule) return [];
    return (studentData?.registrations || [])
      .filter((registration: any) => isEligibleExamRegistration(registration))
      .map((registration: any) => {
        const exception = studentData?.exceptions.get(registration.id) as any;
        const defaultIncluded = schedule.school_id === registration.school_id &&
          schedule.grade.trim().toLocaleLowerCase() === registration.grade.trim().toLocaleLowerCase();
        return { registration, exception, defaultIncluded, included: isExamStudentIncluded(schedule, registration, exception) };
      })
      .filter(({ registration, defaultIncluded, included }: any) => {
        if (!matchesCity(registration.schools?.city, selectedCity)) return false;
        if (q) return `${registration.student_name} ${registration.grade} ${registration.schools?.name}`.toLocaleLowerCase().includes(q);
        return defaultIncluded || included;
      });
  }, [search, selectedCity, selectedSchedule, studentData]);

  const updateException = useMutation({
    mutationFn: async ({ registration, included, exception, defaultIncluded }: { registration: any; included: boolean; exception: any; defaultIncluded: boolean }) => {
      if (included === defaultIncluded) {
        if (exception) {
          const { error } = await db.from("exam_schedule_student_exceptions").delete().eq("id", exception.id);
          if (error) throw error;
        }
        return;
      }
      const { error } = await db.from("exam_schedule_student_exceptions").upsert({
        schedule_id: selectedSchedule.id,
        registration_id: registration.id,
        included,
      }, { onConflict: "schedule_id,registration_id" });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exam-schedule-students", selectedSchedule?.id, selectedCity] });
      toast.success(isRtl ? "تم تحديث الطالب" : "Student timetable updated");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const canSave = !!form.schoolId && !!form.grade.trim() && !!form.name.trim() && !!form.date && !!form.time;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold">{isRtl ? "جدول الامتحانات" : "Exam timetable"}</h2>
          <p className="text-sm text-muted-foreground">{isRtl ? "يظهر الموعد تلقائياً للطلاب النشطين في المدرسة والصف المحددين." : "Schedules automatically match active registrations at the selected school and grade."}</p>
        </div>
        <Button className="gap-2" onClick={openNew}><Plus className="h-4 w-4" />{isRtl ? "إضافة امتحان" : "Add exam"}</Button>
      </div>

      {scheduleError && <Card className="border-destructive/40"><CardContent className="py-5 text-sm text-destructive">{isRtl ? "تعذر تحميل جدول الامتحانات" : "Could not load the exam timetable"}</CardContent></Card>}
      {isLoading ? <Card><CardContent className="py-10 text-center text-muted-foreground">{isRtl ? "جارٍ تحميل الجدول…" : "Loading timetable…"}</CardContent></Card> : schedules.length === 0 ? (
        <Card className="border-dashed"><CardContent className="py-12 text-center">
          <CalendarDays className="mx-auto mb-3 h-10 w-10 text-primary/50" />
          <p className="font-semibold">{isRtl ? "لا توجد امتحانات مضافة" : "No exams added yet"}</p>
          <p className="mt-1 text-sm text-muted-foreground">{isRtl ? "أضف مواعيد الامتحانات حسب المدرسة والصف." : "Add exam dates by school and grade."}</p>
        </CardContent></Card>
      ) : visibleSchedules.length === 0 ? <Card className="border-dashed"><CardContent className="py-10 text-center text-muted-foreground">{isRtl ? "لا توجد امتحانات في المدينة المحددة" : "No exams in the selected city"}</CardContent></Card> : <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {visibleSchedules.map((schedule: any) => <Card key={schedule.id} className="overflow-hidden border-border/70 shadow-sm">
          <div className="h-1 bg-primary" />
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><CardTitle className="truncate text-base">{schedule.exam_name}</CardTitle><p className="mt-1 truncate text-sm text-muted-foreground">{schedule.schools?.name} · {isRtl ? "الصف" : "Grade"} {schedule.grade}</p></div>
              <Badge variant="secondary" className="shrink-0">{schedule.grade}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-2"><CalendarDays className="h-4 w-4 shrink-0 text-primary" />{displayDate(schedule.exam_date, isRtl)}</div>
              <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-2"><Clock3 className="h-4 w-4 text-primary" />{schedule.exam_time?.slice(0, 5)}</div>
            </div>
            {schedule.notes && <p className="line-clamp-2 text-sm text-muted-foreground">{schedule.notes}</p>}
            <div className="flex flex-wrap gap-2 border-t pt-3">
              <Button variant="outline" size="sm" className="gap-2" onClick={() => openStudents(schedule)}><Users className="h-4 w-4" />{isRtl ? "الطلاب والاستثناءات" : "Students & exceptions"}</Button>
              <Button variant="ghost" size="icon" aria-label={isRtl ? "تعديل الامتحان" : "Edit exam"} onClick={() => openEdit(schedule)}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" aria-label={isRtl ? "حذف الامتحان" : "Delete exam"} onClick={() => window.confirm(isRtl ? "حذف هذا الامتحان واستثناءاته؟" : "Delete this exam and its student exceptions?") && deleteSchedule.mutate(schedule.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </CardContent>
        </Card>)}
      </div>}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader><DialogTitle>{editing ? (isRtl ? "تعديل موعد الامتحان" : "Edit exam") : (isRtl ? "إضافة امتحان للجدول" : "Add exam to timetable")}</DialogTitle></DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2"><Label>{isRtl ? "المدرسة" : "School"}</Label>
              <Select value={form.schoolId} onValueChange={(schoolId) => setForm((v) => ({ ...v, schoolId }))}>
                <SelectTrigger><SelectValue placeholder={loadingSchools ? "…" : (isRtl ? "اختر المدرسة" : "Choose school")} /></SelectTrigger>
                <SelectContent>{visibleSchools.map((school: any) => <SelectItem key={school.id} value={school.id}>{school.name} · {school.city}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>{isRtl ? "الصف الدراسي" : "Grade"}</Label><Input value={form.grade} onChange={(e) => setForm((v) => ({ ...v, grade: e.target.value }))} placeholder={isRtl ? "مثال: الصف السادس" : "e.g. Grade 6"} /></div>
            <div className="space-y-2"><Label>{isRtl ? "اسم/مادة الامتحان" : "Exam name / subject"}</Label><Input value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} placeholder={isRtl ? "الرياضيات" : "Mathematics"} /></div>
            <div className="space-y-2"><Label>{isRtl ? "التاريخ" : "Date"}</Label><Input type="date" value={form.date} onChange={(e) => setForm((v) => ({ ...v, date: e.target.value }))} /></div>
            <div className="space-y-2"><Label>{isRtl ? "الوقت" : "Time"}</Label><Input type="time" value={form.time} onChange={(e) => setForm((v) => ({ ...v, time: e.target.value }))} /></div>
            <div className="space-y-2 sm:col-span-2"><Label>{isRtl ? "ملاحظات (اختياري)" : "Notes (optional)"}</Label><Input value={form.notes} onChange={(e) => setForm((v) => ({ ...v, notes: e.target.value }))} /></div>
          </div>
          <Button disabled={!canSave || saveSchedule.isPending} onClick={() => saveSchedule.mutate()}>{saveSchedule.isPending ? (isRtl ? "جارٍ الحفظ…" : "Saving…") : (isRtl ? "حفظ الموعد" : "Save exam")}</Button>
        </DialogContent>
      </Dialog>

      <Dialog open={studentsOpen} onOpenChange={setStudentsOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>{isRtl ? "الطلاب والاستثناءات" : "Students & exceptions"}{selectedSchedule ? ` · ${selectedSchedule.exam_name}` : ""}</DialogTitle></DialogHeader>
          <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={isRtl ? "ابحث بالاسم أو المدرسة أو الصف" : "Search student, school, or grade"} /></div>
          <div className="max-h-[58vh] space-y-2 overflow-y-auto pr-1">
            {loadingStudents ? <p className="py-8 text-center text-muted-foreground">{isRtl ? "جارٍ تحميل الطلاب…" : "Loading students…"}</p> : visibleRegistrations.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">{isRtl ? "لا يوجد طلاب مطابقون" : "No matching students"}</p> : visibleRegistrations.map(({ registration, exception, defaultIncluded, included }: any) => <label key={registration.id} className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 hover:bg-muted/40">
              <Checkbox checked={included} disabled={updateException.isPending} onCheckedChange={(checked) => updateException.mutate({ registration, included: checked === true, exception, defaultIncluded })} />
              <div className="min-w-0 flex-1"><p className="truncate font-medium">{registration.student_name}</p><p className="truncate text-xs text-muted-foreground">{registration.schools?.name} · {isRtl ? "الصف" : "Grade"} {registration.grade}</p></div>
              <Badge variant={included ? "default" : "outline"}>{included ? (isRtl ? "مشمول" : "Included") : (isRtl ? "مستبعد" : "Excluded")}</Badge>
            </label>)}
          </div>
          <p className="text-xs text-muted-foreground">{isRtl ? "يُطابق النظام المدرسة والصف تلقائياً؛ يمكنك تغيير الاختيار لكل طالب." : "School and grade are matched automatically; you can override each student individually."}</p>
        </DialogContent>
      </Dialog>
    </div>
  );
}