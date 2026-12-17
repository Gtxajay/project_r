import "server-only";

import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import type { SubjectRow } from "@/types/database";

export interface AdminSubjectItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  semester: number;
  academicYear: string;
  description: string;
  isPublished: boolean;
  unitCount: number;
  materialCount: number;
  youtubeCount: number;
  createdAt: string;
}

export async function getAdminSubjects(): Promise<AdminSubjectItem[]> {
  const supabase = await createSupabaseAuthServerClient();

  const [subjectsResult, unitsResult, materialsResult, youtubeResult] =
    await Promise.all([
      supabase
        .from("subjects")
        .select(
          "id, slug, name, category, semester, academic_year, description, is_sample, is_published, created_at",
        )
        .eq("is_sample", false)
        .order("semester", { ascending: true })
        .order("name", { ascending: true })
        .returns<SubjectRow[]>(),
      supabase
        .from("units")
        .select("subject_id")
        .returns<{ subject_id: string }[]>(),
      supabase
        .from("materials")
        .select("subject_id")
        .returns<{ subject_id: string }[]>(),
      supabase
        .from("youtube_resources")
        .select("subject_id")
        .returns<{ subject_id: string }[]>(),
    ]);

  if (subjectsResult.error) {
    throw new Error("Failed to load subjects for admin management.");
  }

  if (unitsResult.error || materialsResult.error || youtubeResult.error) {
    throw new Error("Failed to load related subject resource counts.");
  }

  const unitCounts = new Map<string, number>();
  for (const row of unitsResult.data ?? []) {
    unitCounts.set(row.subject_id, (unitCounts.get(row.subject_id) ?? 0) + 1);
  }

  const materialCounts = new Map<string, number>();
  for (const row of materialsResult.data ?? []) {
    materialCounts.set(
      row.subject_id,
      (materialCounts.get(row.subject_id) ?? 0) + 1,
    );
  }

  const youtubeCounts = new Map<string, number>();
  for (const row of youtubeResult.data ?? []) {
    youtubeCounts.set(
      row.subject_id,
      (youtubeCounts.get(row.subject_id) ?? 0) + 1,
    );
  }

  return (subjectsResult.data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    semester: row.semester,
    academicYear: row.academic_year,
    description: row.description,
    isPublished: row.is_published,
    unitCount: unitCounts.get(row.id) ?? 0,
    materialCount: materialCounts.get(row.id) ?? 0,
    youtubeCount: youtubeCounts.get(row.id) ?? 0,
    createdAt: row.created_at,
  }));
}
