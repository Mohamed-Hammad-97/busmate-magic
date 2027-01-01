import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CalendarDays, Route, School } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHero } from "@/components/layout/PageHero";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExamTimetableTab } from "@/components/exams/ExamTimetableTab";
import { TemporaryExamLinesTab } from "@/components/exams/TemporaryExamLinesTab";

export default function Exams() {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  const [tab, setTab] = useState("timetable");

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHero
          icon={CalendarDays}
          title={isRtl ? "الامتحانات" : "Exams"}
          description={isRtl ? "جداول الامتحانات والنقل المؤقت متعدد المدارس" : "Exam timetables and temporary transport across schools"}
          stats={[]}
        />
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 bg-muted/50 p-1">
            <TabsTrigger value="timetable" className="gap-2"><School className="h-4 w-4" />{isRtl ? "جدول الامتحانات" : "Exam timetable"}</TabsTrigger>
            <TabsTrigger value="lines" className="gap-2"><Route className="h-4 w-4" />{isRtl ? "الخطوط المؤقتة" : "Temporary lines"}</TabsTrigger>
          </TabsList>
          <TabsContent value="timetable" className="mt-5"><ExamTimetableTab isRtl={isRtl} /></TabsContent>
          <TabsContent value="lines" className="mt-5"><TemporaryExamLinesTab isRtl={isRtl} /></TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}