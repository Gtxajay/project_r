import "server-only";

import { cache } from "react";
import { mapSubject } from "@/lib/subjects/mappers";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type {
  DbExamCategory,
  DbMaterialType,
  MaterialRow,
  SubjectRow,
  UnitRow,
  YoutubeResourceRow,
} from "@/types/database";
import type { Subject } from "@/types/subject";

export interface RecentPublishedMaterial {
  id: string;
  title: string;
  type: DbMaterialType;
  examCategory: DbExamCategory;
  lastUpdated?: string;
  subjectName: string;
  subjectSlug: string;
  subjectSemester: number;
}

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const SUBJECT_COLUMNS =
  "id, slug, name, category, semester, academic_year, description, is_sample, is_published, created_at";

const UNIT_COLUMNS =
  "id, subject_id, unit_number, title, summary, important_topics, diagram_notes, is_sample, created_at";

const MATERIAL_COLUMNS =
  "id, subject_id, unit_id, title, type, description, exam_category, review_status, publication_status, last_updated, storage_path, external_url, created_at";

const YOUTUBE_RESOURCE_COLUMNS =
  "id, subject_id, unit_id, title, channel, description, exam_category, href, is_sample, publication_status, created_at";

function assertBelongsToSubject(
  rows: ReadonlyArray<{ id: string; subject_id: string }>,
  subjectId: string,
  table: "units" | "materials" | "youtube_resources",
): void {
  for (const row of rows) {
    if (row.subject_id !== subjectId) {
      throw new Error(
        `Row "${row.id}" in "${table}" does not belong to subject "${subjectId}".`,
      );
    }
  }
}

export interface CommandPaletteSubject {
  slug: string;
  name: string;
  category: string;
  semester: number;
}

export interface CommandPaletteMaterial {
  id: string;
  title: string;
  type: DbMaterialType;
  examCategory: DbExamCategory;
  subjectSlug: string;
  subjectName: string;
}

export interface CommandPaletteData {
  subjects: CommandPaletteSubject[];
  materials: CommandPaletteMaterial[];
}

export const getCommandPaletteData = cache(
  async (): Promise<CommandPaletteData> => {
    const supabase = getSupabaseServerClient();

    const { data: subjectRows, error: subjectsError } = await supabase
      .from("subjects")
      .select("id, slug, name, category, semester")
      .eq("is_published", true)
      .eq("is_sample", false)
      .order("semester", { ascending: true })
      .order("name", { ascending: true })
      .returns<
        Pick<SubjectRow, "id" | "slug" | "name" | "category" | "semester">[]
      >();

    if (subjectsError) {
      throw new Error(
        `Failed to fetch subjects for search: ${subjectsError.message}`,
      );
    }

    const subjects = subjectRows ?? [];
    if (subjects.length === 0) {
      return { subjects: [], materials: [] };
    }

    const subjectsById = new Map(
      subjects.map((subject) => [subject.id, subject] as const),
    );

    const { data: materialRows, error: materialsError } = await supabase
      .from("materials")
      .select("id, subject_id, title, type, exam_category")
      .in("subject_id", Array.from(subjectsById.keys()))
      .eq("publication_status", "published")
      .order("title", { ascending: true })
      .returns<
        Pick<
          MaterialRow,
          "id" | "subject_id" | "title" | "type" | "exam_category"
        >[]
      >();

    if (materialsError) {
      throw new Error(
        `Failed to fetch materials for search: ${materialsError.message}`,
      );
    }

    return {
      subjects: subjects.map(({ slug, name, category, semester }) => ({
        slug,
        name,
        category,
        semester,
      })),
      materials: (materialRows ?? []).flatMap((row) => {
        const subject = subjectsById.get(row.subject_id);
        if (!subject) return [];
        return [
          {
            id: row.id,
            title: row.title,
            type: row.type,
            examCategory: row.exam_category,
            subjectSlug: subject.slug,
            subjectName: subject.name,
          },
        ];
      }),
    };
  },
);

export const getPublishedSubjects = cache(async (): Promise<Subject[]> => {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("subjects")
    .select(SUBJECT_COLUMNS)
    .eq("is_published", true)
    .eq("is_sample", false)
    .order("semester", { ascending: true })
    .order("name", { ascending: true })
    .returns<SubjectRow[]>();

  if (error) {
    throw new Error(`Failed to fetch published subjects: ${error.message}`);
  }

  const rows = data ?? [];
  for (const row of rows) {
    if (!row.is_published || row.is_sample) {
      throw new Error(
        `Invalid subject row "${row.id}" in "subjects": expected published non-sample subject.`,
      );
    }
  }

  return rows.map((row) => mapSubject(row, [], [], []));
});

export const getPublishedSubjectBySlug = cache(
  async (slug: string): Promise<Subject | null> => {
  if (!SLUG_PATTERN.test(slug)) {
    return null;
  }

  const supabase = getSupabaseServerClient();

  const { data: subjectRow, error: subjectError } = await supabase
    .from("subjects")
    .select(SUBJECT_COLUMNS)
    .eq("slug", slug)
    .eq("is_published", true)
    .eq("is_sample", false)
    .maybeSingle<SubjectRow>();

  if (subjectError) {
    throw new Error(
      `Failed to fetch subject "${slug}": ${subjectError.message}`,
    );
  }

  if (!subjectRow) {
    return null;
  }

  if (!subjectRow.is_published || subjectRow.is_sample) {
    throw new Error(
      `Invalid subject row "${subjectRow.id}" in "subjects": expected published non-sample subject.`,
    );
  }

  const [unitsResult, materialsResult, youtubeResult] = await Promise.all([
    supabase
      .from("units")
      .select(UNIT_COLUMNS)
      .eq("subject_id", subjectRow.id)
      .eq("is_sample", false)
      .order("unit_number", { ascending: true })
      .returns<UnitRow[]>(),
    supabase
      .from("materials")
      .select(MATERIAL_COLUMNS)
      .eq("subject_id", subjectRow.id)
      .eq("publication_status", "published")
      .order("created_at", { ascending: true })
      .returns<MaterialRow[]>(),
    supabase
      .from("youtube_resources")
      .select(YOUTUBE_RESOURCE_COLUMNS)
      .eq("subject_id", subjectRow.id)
      .eq("publication_status", "published")
      .eq("is_sample", false)
      .order("created_at", { ascending: true })
      .returns<YoutubeResourceRow[]>(),
  ]);

  if (unitsResult.error) {
    throw new Error(
      `Failed to fetch units for subject "${slug}": ${unitsResult.error.message}`,
    );
  }

  if (materialsResult.error) {
    throw new Error(
      `Failed to fetch materials for subject "${slug}": ${materialsResult.error.message}`,
    );
  }

  if (youtubeResult.error) {
    throw new Error(
      `Failed to fetch YouTube resources for subject "${slug}": ${youtubeResult.error.message}`,
    );
  }

  const unitRows = unitsResult.data ?? [];
  const materialRows = materialsResult.data ?? [];
  const youtubeRows = youtubeResult.data ?? [];

  assertBelongsToSubject(unitRows, subjectRow.id, "units");
  assertBelongsToSubject(materialRows, subjectRow.id, "materials");
  assertBelongsToSubject(youtubeRows, subjectRow.id, "youtube_resources");

  for (const unit of unitRows) {
    if (unit.is_sample) {
      throw new Error(
        `Sample row "${unit.id}" in "units" cannot be returned for published subject "${subjectRow.id}".`,
      );
    }
  }

  for (const material of materialRows) {
    if (material.publication_status !== "published") {
      throw new Error(
        `Unpublished row "${material.id}" in "materials" cannot be returned for published subject "${subjectRow.id}".`,
      );
    }
  }

  for (const resource of youtubeRows) {
    if (resource.is_sample || resource.publication_status !== "published") {
      throw new Error(
        `Non-public row "${resource.id}" in "youtube_resources" cannot be returned for published subject "${subjectRow.id}".`,
      );
    }
  }

  return mapSubject(subjectRow, unitRows, materialRows, youtubeRows);
});

export const getPublishedMaterialCount = cache(async (): Promise<number> => {
  const supabase = getSupabaseServerClient();

  const { data: publishedSubjects, error: subjectsError } = await supabase
    .from("subjects")
    .select("id")
    .eq("is_published", true)
    .eq("is_sample", false)
    .returns<Pick<SubjectRow, "id">[]>();

  if (subjectsError) {
    throw new Error(
      `Failed to fetch published subjects for count: ${subjectsError.message}`,
    );
  }

  const subjectIds = (publishedSubjects ?? []).map((row) => row.id);
  if (subjectIds.length === 0) {
    return 0;
  }

  const { count, error } = await supabase
    .from("materials")
    .select("id", { count: "exact", head: true })
    .in("subject_id", subjectIds)
    .eq("publication_status", "published");

  if (error) {
    throw new Error(
      `Failed to count published materials: ${error.message}`,
    );
  }

  return count ?? 0;
});

export const getRecentPublishedMaterials = cache(
  async (limit: number = 6): Promise<RecentPublishedMaterial[]> => {
  const supabase = getSupabaseServerClient();

  const { data: publishedSubjects, error: subjectsError } = await supabase
    .from("subjects")
    .select("id, slug, name, semester")
    .eq("is_published", true)
    .eq("is_sample", false)
    .returns<Pick<SubjectRow, "id" | "slug" | "name" | "semester">[]>();

  if (subjectsError) {
    throw new Error(
      `Failed to fetch published subjects for recent materials: ${subjectsError.message}`,
    );
  }

  const subjectsById = new Map(
    (publishedSubjects ?? []).map((row) => [row.id, row] as const),
  );
  if (subjectsById.size === 0) {
    return [];
  }

  const { data: materials, error: materialsError } = await supabase
    .from("materials")
    .select(
      "id, subject_id, title, type, exam_category, last_updated, created_at",
    )
    .in("subject_id", Array.from(subjectsById.keys()))
    .eq("publication_status", "published")
    .order("created_at", { ascending: false })
    .limit(limit)
    .returns<
      Pick<
        MaterialRow,
        | "id"
        | "subject_id"
        | "title"
        | "type"
        | "exam_category"
        | "last_updated"
        | "created_at"
      >[]
    >();

  if (materialsError) {
    throw new Error(
      `Failed to fetch recent published materials: ${materialsError.message}`,
    );
  }

  return (materials ?? []).flatMap((row) => {
    const subject = subjectsById.get(row.subject_id);
    if (!subject) {
      return [];
    }

    return [
      {
        id: row.id,
        title: row.title,
        type: row.type,
        examCategory: row.exam_category,
        lastUpdated: row.last_updated ?? undefined,
        subjectName: subject.name,
        subjectSlug: subject.slug,
        subjectSemester: subject.semester,
      },
    ];
  });
});
