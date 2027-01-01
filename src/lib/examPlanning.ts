export type ExamRegistrationStatus = "pending_fees" | "complete" | "cancelled" | "archived" | string;

export interface ExamRegistrationCandidate {
  id: string;
  school_id: string;
  grade: string;
  status: ExamRegistrationStatus;
}

export interface ExamScheduleMatch {
  school_id: string;
  grade: string;
}

export interface ExamStudentException {
  included: boolean;
}

export function isEligibleExamRegistration(registration: ExamRegistrationCandidate): boolean {
  return registration.status === "pending_fees" || registration.status === "complete";
}

export function isExamStudentIncluded(
  schedule: ExamScheduleMatch,
  registration: ExamRegistrationCandidate,
  exception?: ExamStudentException | null,
): boolean {
  if (!isEligibleExamRegistration(registration)) return false;
  if (exception) return exception.included;
  return schedule.school_id === registration.school_id &&
    schedule.grade.trim().toLocaleLowerCase() === registration.grade.trim().toLocaleLowerCase();
}

export function getTemporaryLineEndDate(startDate: string, durationDays: number): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !Number.isInteger(durationDays) || durationDays < 1) return null;
  const [year, month, day] = startDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  date.setUTCDate(date.getUTCDate() + durationDays - 1);
  return date.toISOString().slice(0, 10);
}

export function isRunWithinTemporaryLine(startDate: string, durationDays: number, runDate: string): boolean {
  const endDate = getTemporaryLineEndDate(startDate, durationDays);
  return !!endDate && /^\d{4}-\d{2}-\d{2}$/.test(runDate) && runDate >= startDate && runDate <= endDate;
}

export function setRunStudentIncluded(
  registrationIds: string[],
  registrationId: string,
  included: boolean,
): string[] {
  const next = new Set(registrationIds);
  if (included) next.add(registrationId);
  else next.delete(registrationId);
  return [...next];
}