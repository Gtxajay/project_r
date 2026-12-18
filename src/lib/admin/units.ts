import "server-only";

import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import type { SubjectRow, UnitRow } from "@/types/database";

export interface AdminSubjectSummary {
  id: string;
  slug: string;
  name: string;
  category: string;
  semester: number;
  academicYear: string;
  isPublished: boolean;
}

export interface AdminUnitItem {
  id: string;
  unitNumber: number;
  title: string;
  summary: string;
  importantTopics: string[];
  diagramNotes: string[];
  materialCount: number;
  youtubeCount: number;
  createdAt: string;
}

export interface AdminSubjectUnitsData {
  subject: AdminSubjectSummary;
  units: AdminUnitItem[];
}

export async function getAdminSubjectUnits(
  slug: string,
): Promise<AdminSubjectUnitsData | null> {
  const supabase = await createSupabaseAuthServerClient();

  const { data: subject, error: subjectError } = await supabase
    .from("subjects")
    .select(
      "id, slug, name, category, semester, academic_year, is_published, is_sample",
    )
    .eq("slug", slug)
    .eq("is_sample", false)
    .maybeSingle<
      Pick<
        SubjectRow,
        | "id"
        | "slug"
        | "name"
        | "category"
        | "semester"
        | "academic_year"
        | "is_published"
        | "is_sample"
      >
    >();

  if (subjectError) {
    throw new Error("Failed to load subject for unit management.");
  }

  if (!subject) {
    return null;
  }

  const [unitsResult, materialsResult, youtubeResult] = await Promise.all([
    supabase
      .from("units")
      .select(
        "id, subject_id, unit_number, title, summary, important_topics, diagram_notes, is_sample, created_at",
      )
      .eq("subject_id", subject.id)
      .eq("is_sample", false)
      .order("unit_number", { ascending: true })
      .returns<UnitRow[]>(),
    supabase
      .from("materials")
      .select("unit_id")
      .eq("subject_id", subject.id)
      .not("unit_id", "is", null)
      .returns<{ unit_id: string | null }[]>(),
    supabase
      .from("youtube_resources")
      .select("unit_id")
      .eq("subject_id", subject.id)
      .not("unit_id", "is", null)
      .returns<{ unit_id: string | null }[]>(),
  ]);

  if (unitsResult.error) {
    throw new Error("Failed to load units for this subject.");
  }

  if (materialsResult.error || youtubeResult.error) {
    throw new Error("Failed to load unit resource counts.");
  }

  const materialCounts = new Map<string, number>();
  for (const row of materialsResult.data ?? []) {
    if (row.unit_id) {
      materialCounts.set(row.unit_id, (materialCounts.get(row.unit_id) ?? 0) + 1);
    }
  }

  const youtubeCounts = new Map<string, number>();
  for (const row of youtubeResult.data ?? []) {
    if (row.unit_id) {
      youtubeCounts.set(row.unit_id, (youtubeCounts.get(row.unit_id) ?? 0) + 1);
    }
  }

  return {
    subject: {
      id: subject.id,
      slug: subject.slug,
      name: subject.name,
      category: subject.category,
      semester: subject.semester,
      academicYear: subject.academic_year,
      isPublished: subject.is_published,
    },
    units: (unitsResult.data ?? []).map((unit) => ({
      id: unit.id,
      unitNumber: unit.unit_number,
      title: unit.title,
      summary: unit.summary,
      importantTopics: [...unit.important_topics],
      diagramNotes: [...unit.diagram_notes],
      materialCount: materialCounts.get(unit.id) ?? 0,
      youtubeCount: youtubeCounts.get(unit.id) ?? 0,
      createdAt: unit.created_at,
    })),
  };
}
