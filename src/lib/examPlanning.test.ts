// @ts-ignore bun test runner types
import { describe, expect, it } from "bun:test";
import {
  getTemporaryLineEndDate,
  isExamStudentIncluded,
  isRunWithinTemporaryLine,
  setRunStudentIncluded,
} from "./examPlanning";

describe("exam timetable matching", () => {
  const schedule = { school_id: "school-a", grade: "Grade 6" };
  const matchingStudent = { id: "student-a", school_id: "school-a", grade: "grade 6", status: "complete" };

  it("automatically includes active registrations matching school and grade", () => {
    expect(isExamStudentIncluded(schedule, matchingStudent)).toBe(true);
  });

  it("allows explicit exclusion and inclusion exceptions", () => {
    expect(isExamStudentIncluded(schedule, matchingStudent, { included: false })).toBe(false);
    expect(isExamStudentIncluded(schedule, { ...matchingStudent, school_id: "school-b" }, { included: true })).toBe(true);
  });

  it("never includes cancelled or archived registrations even with an inclusion exception", () => {
    expect(isExamStudentIncluded(schedule, { ...matchingStudent, status: "cancelled" }, { included: true })).toBe(false);
    expect(isExamStudentIncluded(schedule, { ...matchingStudent, status: "archived" }, { included: true })).toBe(false);
  });
});

describe("temporary line run dates and independent rosters", () => {
  it("includes the chosen start date and final duration date", () => {
    expect(getTemporaryLineEndDate("2026-12-24", 3)).toBe("2026-12-26");
    expect(isRunWithinTemporaryLine("2026-12-24", 3, "2026-12-26")).toBe(true);
    expect(isRunWithinTemporaryLine("2026-12-24", 3, "2026-12-27")).toBe(false);
  });

  it("allows multiple runs on the same day to keep separate student lists", () => {
    const earlyRun = setRunStudentIncluded([], "student-a", true);
    const laterRun = setRunStudentIncluded([], "student-b", true);
    expect(earlyRun).toEqual(["student-a"]);
    expect(laterRun).toEqual(["student-b"]);
  });
});