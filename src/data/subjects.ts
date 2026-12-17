import type {
  DerivedExamUnit,
  ExamCoverage,
  ExamType,
  Subject,
} from "@/types/subject";

export const EXAM_COVERAGE: Readonly<Record<ExamType, ExamCoverage>> = {
  cat1: {
    exam: "cat1",
    label: "CAT 1",
    summary: "Units 1, 2, and first half of Unit 3",
    units: [
      { unitNumber: 1, portion: "full" },
      { unitNumber: 2, portion: "full" },
      { unitNumber: 3, portion: "first-half" },
    ],
  },
  cat2: {
    exam: "cat2",
    label: "CAT 2",
    summary: "Second half of Unit 3, Units 4, and 5",
    units: [
      { unitNumber: 3, portion: "second-half" },
      { unitNumber: 4, portion: "full" },
      { unitNumber: 5, portion: "full" },
    ],
  },
  semester: {
    exam: "semester",
    label: "Semester Exam",
    summary: "Units 1–5",
    units: [
      { unitNumber: 1, portion: "full" },
      { unitNumber: 2, portion: "full" },
      { unitNumber: 3, portion: "full" },
      { unitNumber: 4, portion: "full" },
      { unitNumber: 5, portion: "full" },
    ],
  },
};

export function getExamCoverage(exam: ExamType): ExamCoverage {
  return EXAM_COVERAGE[exam];
}

export function getExamUnits(
  subject: Subject,
  exam: ExamType,
): DerivedExamUnit[] {
  const coverage = EXAM_COVERAGE[exam];
  const unitsByNumber = new Map(
    subject.units.map((unit) => [unit.number, unit] as const),
  );

  return coverage.units.flatMap(({ unitNumber, portion }) => {
    const unit = unitsByNumber.get(unitNumber);
    return unit ? [{ unit, portion }] : [];
  });
}
