import "server-only";

import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import type {
  DbExamCategory,
  DbPublicationStatus,
  SubjectRow,
  UnitRow,
  YoutubeResourceRow,
} from "@/types/database";

export interface AdminYoutubeResourceItem {
  id: string;
  subjectId: string;
  subjectName: string;
  subjectSlug: string;
  subjectSemester: number;
  unitId: string | null;
  unitNumber: number | null;
  title: string;
  channel: string | null;
  description: string;
  examCategory: DbExamCategory | null;
  href: string;
  publicationStatus: DbPublicationStatus;
  createdAt: string;
}

export async function getAdminYoutubeResources(): Promise<
  AdminYoutubeResourceItem[]
> {
  const supabase = await createSupabaseAuthServerClient();

  const [resourcesResult, subjectsResult, unitsResult] = await Promise.all([
    supabase
      .from("youtube_resources")
      .select(
        "id, subject_id, unit_id, title, channel, description, exam_category, href, is_sample, publication_status, created_at",
      )
      .eq("is_sample", false)
      .order("created_at", { ascending: false })
      .returns<YoutubeResourceRow[]>(),
    supabase
      .from("subjects")
      .select("id, slug, name, semester")
      .returns<Pick<SubjectRow, "id" | "slug" | "name" | "semester">[]>(),
    supabase
      .from("units")
      .select("id, unit_number")
      .returns<Pick<UnitRow, "id" | "unit_number">[]>(),
  ]);

  if (resourcesResult.error) {
    throw new Error("Failed to load YouTube resources for admin management.");
  }

  if (subjectsResult.error || unitsResult.error) {
    throw new Error("Failed to load subjects or units for YouTube resources.");
  }

  const subjectsById = new Map(
    (subjectsResult.data ?? []).map((s) => [s.id, s] as const),
  );
  const unitsById = new Map(
    (unitsResult.data ?? []).map((u) => [u.id, u] as const),
  );

  return (resourcesResult.data ?? []).map((row) => {
    const subject = subjectsById.get(row.subject_id);
    if (!subject) {
      throw new Error(
        `YouTube resource "${row.id}" references missing subject "${row.subject_id}".`,
      );
    }

    const unit = row.unit_id !== null ? unitsById.get(row.unit_id) : undefined;
    if (row.unit_id !== null && !unit) {
      throw new Error(
        `YouTube resource "${row.id}" references missing unit "${row.unit_id}".`,
      );
    }

    return {
      id: row.id,
      subjectId: row.subject_id,
      subjectName: subject.name,
      subjectSlug: subject.slug,
      subjectSemester: subject.semester,
      unitId: row.unit_id,
      unitNumber: unit ? unit.unit_number : null,
      title: row.title,
      channel: row.channel,
      description: row.description,
      examCategory: row.exam_category,
      href: row.href,
      publicationStatus: row.publication_status,
      createdAt: row.created_at,
    };
  });
}
