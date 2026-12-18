"use server";

import { revalidatePath } from "next/cache";
import { verifyAdminUser } from "@/lib/auth/require-admin";
import type { SubjectRow, UnitRow } from "@/types/database";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export type UnitFieldName =
  | "unitNumber"
  | "title"
  | "summary"
  | "importantTopics"
  | "diagramNotes";

export interface UnitMutationResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Partial<Record<UnitFieldName, string>>;
  message?: string;
}

export interface CreateUnitInput {
  unitNumber: number;
  title: string;
  summary: string;
  importantTopicsText: string;
  diagramNotesText: string;
}

export interface UpdateUnitInput {
  title: string;
  summary: string;
  importantTopicsText: string;
  diagramNotesText: string;
}

function parseLineList(
  raw: unknown,
  label: string,
): { ok: true; items: string[] } | { ok: false; error: string } {
  if (typeof raw !== "string") {
    return { ok: true, items: [] };
  }

  const seen = new Set<string>();
  const items: string[] = [];

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.length > 120) {
      return {
        ok: false,
        error: `Each ${label} item must be 120 characters or fewer.`,
      };
    }

    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      items.push(trimmed);
    }
  }

  if (items.length > 20) {
    return {
      ok: false,
      error: `You can add at most 20 ${label} items.`,
    };
  }

  return { ok: true, items };
}

function validateUnitContentFields(input: {
  title: unknown;
  summary: unknown;
  importantTopicsText: unknown;
  diagramNotesText: unknown;
}):
  | {
      ok: true;
      data: {
        title: string;
        summary: string;
        important_topics: string[];
        diagram_notes: string[];
      };
    }
  | {
      ok: false;
      error: string;
      fieldErrors: Partial<Record<UnitFieldName, string>>;
    } {
  const fieldErrors: Partial<Record<UnitFieldName, string>> = {};

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title.length === 0 || title.length > 120) {
    fieldErrors.title = "Title must be between 1 and 120 characters.";
  }

  const summary = typeof input.summary === "string" ? input.summary.trim() : "";
  if (summary.length > 1000) {
    fieldErrors.summary = "Summary must be 1000 characters or fewer.";
  }

  const topicsResult = parseLineList(
    input.importantTopicsText,
    "important topic",
  );
  if (!topicsResult.ok) {
    fieldErrors.importantTopics = topicsResult.error;
  }

  const diagramResult = parseLineList(input.diagramNotesText, "diagram note");
  if (!diagramResult.ok) {
    fieldErrors.diagramNotes = diagramResult.error;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  return {
    ok: true,
    data: {
      title,
      summary,
      important_topics: topicsResult.ok ? topicsResult.items : [],
      diagram_notes: diagramResult.ok ? diagramResult.items : [],
    },
  };
}

function revalidateUnitPaths(slug: string) {
  revalidatePath("/");
  revalidatePath("/subjects");
  revalidatePath(`/subjects/${slug}`);
  revalidatePath(`/subjects/${slug}/revise`);
  revalidatePath("/admin");
  revalidatePath("/admin/subjects");
  revalidatePath(`/admin/subjects/${slug}/units`);
  revalidatePath("/admin/materials");
  revalidatePath("/admin/youtube");
}

async function resolveVerifiedSubject(
  supabase: Extract<
    Awaited<ReturnType<typeof verifyAdminUser>>,
    { status: "authorized" }
  >["supabase"],
  subjectSlug: string,
): Promise<Pick<SubjectRow, "id" | "slug" | "name"> | null> {
  if (!SLUG_PATTERN.test(subjectSlug)) {
    return null;
  }

  const { data, error } = await supabase
    .from("subjects")
    .select("id, slug, name")
    .eq("slug", subjectSlug)
    .eq("is_sample", false)
    .maybeSingle<Pick<SubjectRow, "id" | "slug" | "name">>();

  if (error) {
    throw new Error("Subject lookup failed.");
  }

  return data;
}

export async function createUnitAction(
  subjectSlug: string,
  input: CreateUnitInput,
): Promise<UnitMutationResult> {
  const verification = await verifyAdminUser().catch(() => null);
  if (!verification || verification.status !== "authorized") {
    return { ok: false, error: "Administrator access required." };
  }

  const { supabase } = verification;

  let subject: Pick<SubjectRow, "id" | "slug" | "name"> | null = null;
  try {
    subject = await resolveVerifiedSubject(supabase, subjectSlug);
  } catch {
    return { ok: false, error: "Unable to verify subject." };
  }

  if (!subject) {
    return { ok: false, error: "Subject not found." };
  }

  const unitNumber = Number(input.unitNumber);
  const contentValidation = validateUnitContentFields(input);
  const fieldErrors: Partial<Record<UnitFieldName, string>> = contentValidation.ok
    ? {}
    : { ...contentValidation.fieldErrors };

  if (!Number.isInteger(unitNumber) || unitNumber < 1 || unitNumber > 5) {
    fieldErrors.unitNumber = "Unit number must be between 1 and 5.";
  }

  if (Object.keys(fieldErrors).length > 0 || !contentValidation.ok) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  const { data: created, error } = await supabase
    .from("units")
    .insert({
      subject_id: subject.id,
      unit_number: unitNumber,
      title: contentValidation.data.title,
      summary: contentValidation.data.summary,
      important_topics: contentValidation.data.important_topics,
      diagram_notes: contentValidation.data.diagram_notes,
      is_sample: false,
    })
    .select("id, unit_number, title")
    .maybeSingle<Pick<UnitRow, "id" | "unit_number" | "title">>();

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "This unit number already exists for this subject",
        fieldErrors: {
          unitNumber: "This unit number already exists for this subject",
        },
      };
    }
    console.error("Failed to create unit.", { code: error.code });
    return { ok: false, error: "Unable to create unit." };
  }

  if (!created) {
    return { ok: false, error: "Unit creation was not permitted." };
  }

  revalidateUnitPaths(subject.slug);
  return {
    ok: true,
    message: `Added Unit ${created.unit_number}: "${created.title}".`,
  };
}

export async function updateUnitAction(
  subjectSlug: string,
  unitId: string,
  input: UpdateUnitInput,
): Promise<UnitMutationResult> {
  const verification = await verifyAdminUser().catch(() => null);
  if (!verification || verification.status !== "authorized") {
    return { ok: false, error: "Administrator access required." };
  }

  if (!UUID_PATTERN.test(unitId)) {
    return { ok: false, error: "Invalid unit identifier." };
  }

  const { supabase } = verification;

  let subject: Pick<SubjectRow, "id" | "slug" | "name"> | null = null;
  try {
    subject = await resolveVerifiedSubject(supabase, subjectSlug);
  } catch {
    return { ok: false, error: "Unable to verify subject." };
  }

  if (!subject) {
    return { ok: false, error: "Subject not found." };
  }

  const contentValidation = validateUnitContentFields(input);
  if (!contentValidation.ok) {
    return {
      ok: false,
      error: contentValidation.error,
      fieldErrors: contentValidation.fieldErrors,
    };
  }

  const { data: updated, error } = await supabase
    .from("units")
    .update({
      title: contentValidation.data.title,
      summary: contentValidation.data.summary,
      important_topics: contentValidation.data.important_topics,
      diagram_notes: contentValidation.data.diagram_notes,
    })
    .eq("id", unitId)
    .eq("subject_id", subject.id)
    .eq("is_sample", false)
    .select("id, unit_number, title")
    .maybeSingle<Pick<UnitRow, "id" | "unit_number" | "title">>();

  if (error) {
    console.error("Failed to update unit.", { code: error.code });
    return { ok: false, error: "Unable to update unit." };
  }

  if (!updated) {
    return { ok: false, error: "Unit not found or update not permitted." };
  }

  revalidateUnitPaths(subject.slug);
  return {
    ok: true,
    message: `Updated Unit ${updated.unit_number}: "${updated.title}".`,
  };
}

export async function deleteUnitAction(
  subjectSlug: string,
  unitId: string,
): Promise<UnitMutationResult> {
  const verification = await verifyAdminUser().catch(() => null);
  if (!verification || verification.status !== "authorized") {
    return { ok: false, error: "Administrator access required." };
  }

  if (!UUID_PATTERN.test(unitId)) {
    return { ok: false, error: "Invalid unit identifier." };
  }

  const { supabase } = verification;

  let subject: Pick<SubjectRow, "id" | "slug" | "name"> | null = null;
  try {
    subject = await resolveVerifiedSubject(supabase, subjectSlug);
  } catch {
    return { ok: false, error: "Unable to verify subject." };
  }

  if (!subject) {
    return { ok: false, error: "Subject not found." };
  }

  const { data: existing, error: fetchError } = await supabase
    .from("units")
    .select("id, unit_number, title")
    .eq("id", unitId)
    .eq("subject_id", subject.id)
    .eq("is_sample", false)
    .maybeSingle<Pick<UnitRow, "id" | "unit_number" | "title">>();

  if (fetchError) {
    console.error("Failed to load unit before deletion.", {
      code: fetchError.code,
    });
    return { ok: false, error: "Unable to verify unit before deletion." };
  }

  if (!existing) {
    return { ok: false, error: "Unit not found." };
  }

  const [materialsCount, youtubeCount] = await Promise.all([
    supabase
      .from("materials")
      .select("id", { count: "exact", head: true })
      .eq("unit_id", existing.id),
    supabase
      .from("youtube_resources")
      .select("id", { count: "exact", head: true })
      .eq("unit_id", existing.id),
  ]);

  if (materialsCount.error || youtubeCount.error) {
    console.error("Failed to count unit references before deletion.");
    return {
      ok: false,
      error: "Unable to verify related materials or YouTube resources.",
    };
  }

  const matRefs = materialsCount.count ?? 0;
  const ytRefs = youtubeCount.count ?? 0;

  if (matRefs > 0 || ytRefs > 0) {
    return {
      ok: false,
      error: `Cannot delete Unit ${existing.unit_number} while ${matRefs} material(s) and ${ytRefs} YouTube resource(s) reference it. Reassign or remove them first.`,
    };
  }

  const { data: deleted, error: deleteError } = await supabase
    .from("units")
    .delete()
    .eq("id", existing.id)
    .eq("subject_id", subject.id)
    .eq("is_sample", false)
    .select("id, unit_number, title")
    .maybeSingle<Pick<UnitRow, "id" | "unit_number" | "title">>();

  if (deleteError) {
    console.error("Failed to delete unit.", { code: deleteError.code });
    return { ok: false, error: "Unable to delete unit." };
  }

  if (!deleted) {
    return {
      ok: false,
      error: "Unit could not be deleted. Refresh and try again.",
    };
  }

  revalidateUnitPaths(subject.slug);
  return {
    ok: true,
    message: `Deleted Unit ${deleted.unit_number}: "${deleted.title}".`,
  };
}
