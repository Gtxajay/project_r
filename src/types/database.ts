export type DbMaterialType = "pdf" | "notes" | "questions" | "video" | "other";

export type DbExamCategory =
  | "cat1"
  | "cat2"
  | "semester"
  | "unit"
  | "preparation";

export type DbReviewStatus = "reviewed" | "unreviewed";

export type DbPublicationStatus = "draft" | "pending_review" | "published";

export type DbReportReason =
  | "incorrect_content"
  | "outdated_material"
  | "broken_pdf"
  | "wrong_subject_unit"
  | "other";

export type DbReportStatus = "open" | "reviewed" | "resolved" | "dismissed";

export interface MaterialReportRow {
  id: string;
  material_id: string;
  reason: DbReportReason;
  description: string;
  status: DbReportStatus;
  reporter_hash: string;
  admin_note: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface SubjectRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  semester: number;
  academic_year: string;
  description: string;
  is_sample: boolean;
  is_published: boolean;
  created_at: string;
}

export interface UnitRow {
  id: string;
  subject_id: string;
  unit_number: number;
  title: string;
  summary: string;
  important_topics: string[];
  diagram_notes: string[];
  is_sample: boolean;
  created_at: string;
}

export interface MaterialRow {
  id: string;
  subject_id: string;
  unit_id: string | null;
  title: string;
  type: DbMaterialType;
  description: string;
  exam_category: DbExamCategory;
  review_status: DbReviewStatus;
  publication_status: DbPublicationStatus;
  last_updated: string | null;
  storage_path: string | null;
  external_url: string | null;
  created_at: string;
}

export interface YoutubeResourceRow {
  id: string;
  subject_id: string;
  unit_id: string | null;
  title: string;
  channel: string | null;
  description: string;
  exam_category: DbExamCategory | null;
  href: string;
  is_sample: boolean;
  publication_status: DbPublicationStatus;
  created_at: string;
}
