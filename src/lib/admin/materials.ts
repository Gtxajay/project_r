import "server-only";

import { isValidStoragePath } from "@/lib/storage/paths";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import type {
  DbExamCategory,
  DbMaterialType,
  DbPublicationStatus,
  DbReviewStatus,
  MaterialRow,
  SubjectRow,
  UnitRow,
} from "@/types/database";

export interface AdminUnitOption {
  id: string;
  subjectId: string;
  unitNumber: number;
  title: string;
}

export interface AdminSubjectOption {
  id: string;
  slug: string;
  name: string;
  semester: number;
  isPublished: boolean;
  units: AdminUnitOption[];
}

export interface AdminMaterialItem {
  id: string;
  subjectId: string;
  subjectName: string;
  subjectSlug: string;
  subjectSemester: number;
  unitId: string | null;
  unitNumber: number | null;
  unitTitle: string | null;
  title: string;
  description: string;
  type: DbMaterialType;
  examCategory: DbExamCategory;
  reviewStatus: DbReviewStatus;
  publicationStatus: DbPublicationStatus;
  lastUpdated: string | null;
  hasPdf: boolean;
  hasExternalUrl: boolean;
  createdAt: string;
}

export async function getAdminSubjectsWithUnits(): Promise<
  AdminSubjectOption[]
> {
  const supabase = await createSupabaseAuthServerClient();

  const [subjectsResult, unitsResult] = await Promise.all([
    supabase
      .from("subjects")
      .select("id, slug, name, semester, is_published")
      .order("semester", { ascending: true })
      .order("name", { ascending: true })
      .returns<
        Pick<
          SubjectRow,
          "id" | "slug" | "name" | "semester" | "is_published"
        >[]
      >(),
    supabase
      .from("units")
      .select("id, subject_id, unit_number, title")
      .order("unit_number", { ascending: true })
      .returns<Pick<UnitRow, "id" | "subject_id" | "unit_number" | "title">[]>(),
  ]);

  if (subjectsResult.error) {
    throw new Error("Failed to load subjects for admin material upload.");
  }

  if (unitsResult.error) {
    throw new Error("Failed to load units for admin material upload.");
  }

  const unitsBySubject = new Map<string, AdminUnitOption[]>();
  for (const unit of unitsResult.data ?? []) {
    const list = unitsBySubject.get(unit.subject_id) ?? [];
    list.push({
      id: unit.id,
      subjectId: unit.subject_id,
      unitNumber: unit.unit_number,
      title: unit.title,
    });
    unitsBySubject.set(unit.subject_id, list);
  }

  return (subjectsResult.data ?? []).map((subject) => ({
    id: subject.id,
    slug: subject.slug,
    name: subject.name,
    semester: subject.semester,
    isPublished: subject.is_published,
    units: unitsBySubject.get(subject.id) ?? [],
  }));
}

export async function getAdminMaterials(): Promise<AdminMaterialItem[]> {
  const supabase = await createSupabaseAuthServerClient();

  const [materialsResult, subjectsResult, unitsResult] = await Promise.all([
    supabase
      .from("materials")
      .select(
        "id, subject_id, unit_id, title, type, description, exam_category, review_status, publication_status, last_updated, storage_path, external_url, created_at",
      )
      .order("created_at", { ascending: false })
      .returns<MaterialRow[]>(),
    supabase
      .from("subjects")
      .select("id, slug, name, semester")
      .returns<Pick<SubjectRow, "id" | "slug" | "name" | "semester">[]>(),
    supabase
      .from("units")
      .select("id, subject_id, unit_number, title")
      .returns<Pick<UnitRow, "id" | "subject_id" | "unit_number" | "title">[]>(),
  ]);

  if (materialsResult.error) {
    throw new Error("Failed to load materials for admin management.");
  }

  if (subjectsResult.error) {
    throw new Error("Failed to load subjects for admin management.");
  }

  if (unitsResult.error) {
    throw new Error("Failed to load units for admin management.");
  }

  const subjectsById = new Map(
    (subjectsResult.data ?? []).map((subject) => [subject.id, subject] as const),
  );
  const unitsById = new Map(
    (unitsResult.data ?? []).map((unit) => [unit.id, unit] as const),
  );

  return (materialsResult.data ?? []).map((row) => {
    const subject = subjectsById.get(row.subject_id);
    if (!subject) {
      throw new Error(
        `Material "${row.id}" references missing subject "${row.subject_id}".`,
      );
    }

    let unit:
      | Pick<UnitRow, "id" | "subject_id" | "unit_number" | "title">
      | undefined;
    if (row.unit_id !== null) {
      unit = unitsById.get(row.unit_id);
      if (!unit) {
        throw new Error(
          `Material "${row.id}" references missing unit "${row.unit_id}".`,
        );
      }
    }

    return {
      id: row.id,
      subjectId: row.subject_id,
      subjectName: subject.name,
      subjectSlug: subject.slug,
      subjectSemester: subject.semester,
      unitId: row.unit_id,
      unitNumber: unit ? unit.unit_number : null,
      unitTitle: unit ? unit.title : null,
      title: row.title,
      description: row.description,
      type: row.type,
      examCategory: row.exam_category,
      reviewStatus: row.review_status,
      publicationStatus: row.publication_status,
      lastUpdated: row.last_updated,
      hasPdf: isValidStoragePath(row.storage_path),
      hasExternalUrl: Boolean(row.external_url && row.external_url.trim()),
      createdAt: row.created_at,
    };
  });
}
