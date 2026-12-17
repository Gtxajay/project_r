export type UnitNumber = 1 | 2 | 3 | 4 | 5;

export type MaterialType = "pdf" | "notes" | "questions" | "video" | "other";

export type ExamCategory = "cat1" | "cat2" | "semester" | "unit" | "preparation";

export type ExamType = "cat1" | "cat2" | "semester";

export type ReviewStatus = "reviewed" | "unreviewed";

export type PublicationStatus = "draft" | "pending_review" | "published";

export type UnitPortion = "full" | "first-half" | "second-half";

export interface Unit {
  number: UnitNumber;
  title: string;
  summary: string;
  importantTopics: string[];
  diagramNotes: string[];
  isSample: boolean;
}

export interface Material {
  id: string;
  title: string;
  type: MaterialType;
  description: string;
  examCategory: ExamCategory;
  unitNumber?: UnitNumber;
  reviewStatus: ReviewStatus;
  lastUpdated?: string;
  storagePath?: string;
  href?: string;
}

export interface YoutubeResource {
  id: string;
  title: string;
  channel?: string;
  description: string;
  examCategory?: ExamCategory;
  unitNumber?: UnitNumber;
  isSample?: boolean;
  href?: string;
}

export interface Subject {
  slug: string;
  name: string;
  category: string;
  semester: number;
  academicYear: string;
  description: string;
  units: Unit[];
  materials: Material[];
  youtubeResources: YoutubeResource[];
}

export interface ExamUnitCoverage {
  unitNumber: UnitNumber;
  portion: UnitPortion;
}

export interface ExamCoverage {
  exam: ExamType;
  label: string;
  summary: string;
  units: readonly ExamUnitCoverage[];
}

export interface DerivedExamUnit {
  unit: Unit;
  portion: UnitPortion;
}
