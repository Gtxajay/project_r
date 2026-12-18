"use server";

import { revalidatePath } from "next/cache";
import { verifyAdminUser } from "@/lib/auth/require-admin";
import { parseAndNormalizeYoutubeUrl } from "@/lib/youtube/urls";
import type {
  DbExamCategory,
  DbPublicationStatus,
  SubjectRow,
  UnitRow,
  YoutubeResourceRow,
} from "@/types/database";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const VALID_EXAM_CATEGORIES: ReadonlySet<DbExamCategory> = new Set([
  "cat1",
  "cat2",
  "semester",
  "unit",
  "preparation",
]);

export interface YoutubeMutationResult {
  ok: boolean;
  error?: string;
  message?: string;
}

export interface YoutubeResourceInput {
  subjectId: string;
  unitId: string | null;
  title: string;
  channel: string;
  description: string;
  examCategory: DbExamCategory | null;
  href: string;
}

function validateFields(input: YoutubeResourceInput):
  | {
      ok: true;
      data: {
        subject_id: string;
        unit_id: string | null;
        title: string;
        channel: string | null;
        description: string;
        exam_category: DbExamCategory | null;
        href: string;
      };
    }
  | { ok: false; error: string } {
  const subjectId =
    typeof input.subjectId === "string" ? input.subjectId.trim() : "";
  if (!UUID_PATTERN.test(subjectId)) {
    return { ok: false, error: "Please select a valid subject." };
  }

  const rawUnitId = typeof input.unitId === "string" ? input.unitId.trim() : "";
  const unitId = rawUnitId.length > 0 ? rawUnitId : null;
  if (unitId !== null && !UUID_PATTERN.test(unitId)) {
    return { ok: false, error: "Please select a valid unit." };
  }

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title.length === 0 || title.length > 200) {
    return { ok: false, error: "Title must be between 1 and 200 characters." };
  }

  const rawChannel =
    typeof input.channel === "string" ? input.channel.trim() : "";
  if (rawChannel.length > 120) {
    return {
      ok: false,
      error: "Channel name must be 120 characters or fewer.",
    };
  }
  const channel = rawChannel.length > 0 ? rawChannel : null;

  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  if (description.length > 1000) {
    return {
      ok: false,
      error: "Description must be 1000 characters or fewer.",
    };
  }

  const rawExam =
    typeof input.examCategory === "string" ? input.examCategory.trim() : "";
  let examCategory: DbExamCategory | null = null;
  if (rawExam.length > 0) {
    if (!VALID_EXAM_CATEGORIES.has(rawExam as DbExamCategory)) {
      return { ok: false, error: "Please select a valid exam category." };
    }
    examCategory = rawExam as DbExamCategory;
  }

  const normalizedHref =
    typeof input.href === "string"
      ? parseAndNormalizeYoutubeUrl(input.href)
      : null;
  if (!normalizedHref) {
    return {
      ok: false,
      error:
        "Please enter a valid YouTube video or playlist URL (youtube.com or youtu.be).",
    };
  }

  return {
    ok: true,
    data: {
      subject_id: subjectId,
      unit_id: unitId,
      title,
      channel,
      description,
      exam_category: examCategory,
      href: normalizedHref,
    },
  };
}

function mapYoutubeDbError(code: string | undefined, fallback: string): string {
  switch (code) {
    case "42501":
      return "Permission denied. Please verify admin database policies for YouTube resources.";
    case "23505":
      return "This link is already added.";
    case "23503":
      return "Selected subject or unit no longer exists.";
    case "23514":
      return "One or more fields do not meet database constraints.";
    default:
      return fallback;
  }
}

function revalidateYoutubePaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/subjects");
  if (slug) {
    revalidatePath(`/subjects/${slug}`);
    revalidatePath(`/subjects/${slug}/revise`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/youtube");
  revalidatePath("/admin/subjects");
}

export async function createYoutubeResourceAction(
  input: YoutubeResourceInput,
): Promise<YoutubeMutationResult> {
  const verification = await verifyAdminUser().catch(() => null);
  if (!verification || verification.status !== "authorized") {
    return { ok: false, error: "Administrator access required." };
  }

  const validated = validateFields(input);
  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  const { supabase } = verification;

  const { data: subject, error: subjectError } = await supabase
    .from("subjects")
    .select("id, slug")
    .eq("id", validated.data.subject_id)
    .maybeSingle<Pick<SubjectRow, "id" | "slug">>();

  if (subjectError || !subject) {
    return { ok: false, error: "Selected subject was not found." };
  }

  if (validated.data.unit_id !== null) {
    const { data: unit, error: unitError } = await supabase
      .from("units")
      .select("id")
      .eq("id", validated.data.unit_id)
      .eq("subject_id", subject.id)
      .maybeSingle<Pick<UnitRow, "id">>();

    if (unitError || !unit) {
      return {
        ok: false,
        error: "Selected unit does not belong to the selected subject.",
      };
    }
  }

  const { data: created, error: insertError } = await supabase
    .from("youtube_resources")
    .insert({
      ...validated.data,
      is_sample: false,
      publication_status: "draft" satisfies DbPublicationStatus,
    })
    .select("id, title")
    .maybeSingle<Pick<YoutubeResourceRow, "id" | "title">>();

  if (insertError) {
    console.error("YouTube resource insert failed:", insertError.code);
    return {
      ok: false,
      error: mapYoutubeDbError(
        insertError.code,
        "Unable to save YouTube resource.",
      ),
    };
  }

  if (!created) {
    return { ok: false, error: "YouTube resource was not saved." };
  }

  revalidateYoutubePaths(subject.slug);
  return { ok: true, message: `Added "${created.title}" as draft.` };
}

export async function updateYoutubeResourceAction(
  id: string,
  input: YoutubeResourceInput,
): Promise<YoutubeMutationResult> {
  const verification = await verifyAdminUser().catch(() => null);
  if (!verification || verification.status !== "authorized") {
    return { ok: false, error: "Administrator access required." };
  }

  if (!UUID_PATTERN.test(id)) {
    return { ok: false, error: "Invalid YouTube resource identifier." };
  }

  const validated = validateFields(input);
  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  const { supabase } = verification;

  const { data: existing, error: existingError } = await supabase
    .from("youtube_resources")
    .select("id, subject_id")
    .eq("id", id)
    .eq("is_sample", false)
    .maybeSingle<Pick<YoutubeResourceRow, "id" | "subject_id">>();

  if (existingError || !existing) {
    return { ok: false, error: "YouTube resource not found." };
  }

  const { data: newSubject, error: subjectError } = await supabase
    .from("subjects")
    .select("id, slug")
    .eq("id", validated.data.subject_id)
    .maybeSingle<Pick<SubjectRow, "id" | "slug">>();

  if (subjectError || !newSubject) {
    return { ok: false, error: "Selected subject was not found." };
  }

  if (validated.data.unit_id !== null) {
    const { data: unit, error: unitError } = await supabase
      .from("units")
      .select("id")
      .eq("id", validated.data.unit_id)
      .eq("subject_id", newSubject.id)
      .maybeSingle<Pick<UnitRow, "id">>();

    if (unitError || !unit) {
      return {
        ok: false,
        error: "Selected unit does not belong to the selected subject.",
      };
    }
  }

  const { data: updated, error: updateError } = await supabase
    .from("youtube_resources")
    .update(validated.data)
    .eq("id", existing.id)
    .eq("is_sample", false)
    .select("id, title")
    .maybeSingle<Pick<YoutubeResourceRow, "id" | "title">>();

  if (updateError) {
    console.error("YouTube resource update failed:", updateError.code);
    return {
      ok: false,
      error: mapYoutubeDbError(
        updateError.code,
        "Unable to update YouTube resource.",
      ),
    };
  }

  if (!updated) {
    return {
      ok: false,
      error: "YouTube resource not found or update not permitted.",
    };
  }

  if (existing.subject_id !== newSubject.id) {
    const { data: oldSubject } = await supabase
      .from("subjects")
      .select("slug")
      .eq("id", existing.subject_id)
      .maybeSingle<Pick<SubjectRow, "slug">>();
    if (oldSubject?.slug) {
      revalidatePath(`/subjects/${oldSubject.slug}`);
    }
  }

  revalidateYoutubePaths(newSubject.slug);
  return { ok: true, message: `Updated "${updated.title}".` };
}

export async function toggleYoutubePublicationAction(
  id: string,
  nextPublished: boolean,
): Promise<YoutubeMutationResult> {
  const verification = await verifyAdminUser().catch(() => null);
  if (!verification || verification.status !== "authorized") {
    return { ok: false, error: "Administrator access required." };
  }

  if (!UUID_PATTERN.test(id) || typeof nextPublished !== "boolean") {
    return { ok: false, error: "Invalid publication request." };
  }

  const { supabase } = verification;
  const nextStatus: DbPublicationStatus = nextPublished ? "published" : "draft";

  const { data: updated, error } = await supabase
    .from("youtube_resources")
    .update({ publication_status: nextStatus })
    .eq("id", id)
    .eq("is_sample", false)
    .select("id, subject_id, title, publication_status")
    .maybeSingle<
      Pick<
        YoutubeResourceRow,
        "id" | "subject_id" | "title" | "publication_status"
      >
    >();

  if (error) {
    console.error("YouTube resource publication update failed:", error.code);
    return {
      ok: false,
      error: mapYoutubeDbError(
        error.code,
        "Unable to update publication status.",
      ),
    };
  }

  if (!updated) {
    return { ok: false, error: "YouTube resource not found." };
  }

  const { data: subject } = await supabase
    .from("subjects")
    .select("slug")
    .eq("id", updated.subject_id)
    .maybeSingle<Pick<SubjectRow, "slug">>();

  revalidateYoutubePaths(subject?.slug);
  return {
    ok: true,
    message:
      updated.publication_status === "published"
        ? `Published "${updated.title}".`
        : `Unpublished "${updated.title}" to draft.`,
  };
}

export async function deleteYoutubeResourceAction(
  id: string,
): Promise<YoutubeMutationResult> {
  const verification = await verifyAdminUser().catch(() => null);
  if (!verification || verification.status !== "authorized") {
    return { ok: false, error: "Administrator access required." };
  }

  if (!UUID_PATTERN.test(id)) {
    return { ok: false, error: "Invalid YouTube resource identifier." };
  }

  const { supabase } = verification;

  const { data: deleted, error } = await supabase
    .from("youtube_resources")
    .delete()
    .eq("id", id)
    .eq("is_sample", false)
    .select("id, subject_id, title")
    .maybeSingle<Pick<YoutubeResourceRow, "id" | "subject_id" | "title">>();

  if (error) {
    console.error("YouTube resource delete failed:", error.code);
    return {
      ok: false,
      error: mapYoutubeDbError(
        error.code,
        "Unable to delete YouTube resource.",
      ),
    };
  }

  if (!deleted) {
    return { ok: false, error: "YouTube resource not found." };
  }

  const { data: subject } = await supabase
    .from("subjects")
    .select("slug")
    .eq("id", deleted.subject_id)
    .maybeSingle<Pick<SubjectRow, "slug">>();

  revalidateYoutubePaths(subject?.slug);
  return { ok: true, message: `Deleted "${deleted.title}".` };
}
