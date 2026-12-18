"use server";

import { revalidatePath } from "next/cache";
import { verifyAdminUser } from "@/lib/auth/require-admin";
import type { SubjectRow } from "@/types/database";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ACADEMIC_YEAR_PATTERN = /^\d{4}–\d{2}$/;

export interface SubjectMutationResult {
  ok: boolean;
  error?: string;
  message?: string;
}

export interface CreateSubjectInput {
  name: string;
  slug: string;
  category: string;
  semester: number;
  academicYear: string;
  description: string;
}

export interface UpdateSubjectInput {
  name: string;
  category: string;
  semester: number;
  academicYear: string;
  description: string;
}

function validateCommonFields(input: {
  name: unknown;
  category: unknown;
  semester: unknown;
  academicYear: unknown;
  description: unknown;
}):
  | {
      ok: true;
      data: {
        name: string;
        category: string;
        semester: number;
        academic_year: string;
        description: string;
      };
    }
  | { ok: false; error: string } {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (name.length === 0 || name.length > 100) {
    return { ok: false, error: "Name must be between 1 and 100 characters." };
  }

  const category =
    typeof input.category === "string" ? input.category.trim() : "";
  if (category.length === 0 || category.length > 100) {
    return {
      ok: false,
      error: "Category must be between 1 and 100 characters.",
    };
  }

  const semester = Number(input.semester);
  if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
    return { ok: false, error: "Semester must be an integer between 1 and 8." };
  }

  const rawYear =
    typeof input.academicYear === "string"
      ? input.academicYear.trim().replace(/-/g, "–")
      : "";
  if (!ACADEMIC_YEAR_PATTERN.test(rawYear)) {
    return {
      ok: false,
      error: 'Academic year must match format "YYYY–YY" (e.g. 2026–27).',
    };
  }

  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  if (description.length > 1000) {
    return {
      ok: false,
      error: "Description must be 1000 characters or fewer.",
    };
  }

  return {
    ok: true,
    data: {
      name,
      category,
      semester,
      academic_year: rawYear,
      description,
    },
  };
}

function revalidateSubjectPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/subjects");
  if (slug) {
    revalidatePath(`/subjects/${slug}`);
    revalidatePath(`/subjects/${slug}/revise`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/subjects");
  revalidatePath("/admin/materials");
}

export async function createSubjectAction(
  input: CreateSubjectInput,
): Promise<SubjectMutationResult> {
  const verification = await verifyAdminUser().catch(() => null);
  if (!verification || verification.status !== "authorized") {
    return { ok: false, error: "Administrator access required." };
  }

  const slug = typeof input.slug === "string" ? input.slug.trim() : "";
  if (slug.length === 0 || slug.length > 60 || !SLUG_PATTERN.test(slug)) {
    return {
      ok: false,
      error:
        "Slug must be 1–60 lowercase letters, numbers, or single hyphens (e.g. operating-systems).",
    };
  }

  const validated = validateCommonFields(input);
  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  const { supabase } = verification;
  const { data: created, error } = await supabase
    .from("subjects")
    .insert({
      ...validated.data,
      slug,
      is_sample: false,
      is_published: false,
    })
    .select("id, slug, name")
    .maybeSingle<Pick<SubjectRow, "id" | "slug" | "name">>();

  if (error) {
    if (error.code === "23505") {
      return { ok: false, error: "This slug is already in use" };
    }
    console.error("Failed to create subject.");
    return { ok: false, error: "Unable to create subject." };
  }

  if (!created) {
    return { ok: false, error: "Subject creation was not permitted." };
  }

  revalidateSubjectPaths(created.slug);
  return { ok: true, message: `Created subject "${created.name}".` };
}

export async function updateSubjectAction(
  id: string,
  input: UpdateSubjectInput,
): Promise<SubjectMutationResult> {
  const verification = await verifyAdminUser().catch(() => null);
  if (!verification || verification.status !== "authorized") {
    return { ok: false, error: "Administrator access required." };
  }

  if (!UUID_PATTERN.test(id)) {
    return { ok: false, error: "Invalid subject identifier." };
  }

  const validated = validateCommonFields(input);
  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  const { supabase } = verification;
  const { data: updated, error } = await supabase
    .from("subjects")
    .update(validated.data)
    .eq("id", id)
    .eq("is_sample", false)
    .select("id, slug, name")
    .maybeSingle<Pick<SubjectRow, "id" | "slug" | "name">>();

  if (error) {
    console.error("Failed to update subject.");
    return { ok: false, error: "Unable to update subject." };
  }

  if (!updated) {
    return { ok: false, error: "Subject not found or update not permitted." };
  }

  revalidateSubjectPaths(updated.slug);
  return { ok: true, message: `Updated subject "${updated.name}".` };
}

export async function toggleSubjectPublicationAction(
  id: string,
  nextPublished: boolean,
): Promise<SubjectMutationResult> {
  const verification = await verifyAdminUser().catch(() => null);
  if (!verification || verification.status !== "authorized") {
    return { ok: false, error: "Administrator access required." };
  }

  if (!UUID_PATTERN.test(id) || typeof nextPublished !== "boolean") {
    return { ok: false, error: "Invalid publication request." };
  }

  const { supabase } = verification;
  const { data: updated, error } = await supabase
    .from("subjects")
    .update({ is_published: nextPublished })
    .eq("id", id)
    .eq("is_sample", false)
    .select("id, slug, name, is_published")
    .maybeSingle<Pick<SubjectRow, "id" | "slug" | "name" | "is_published">>();

  if (error) {
    console.error("Failed to update subject publication status.");
    return { ok: false, error: "Unable to update publication status." };
  }

  if (!updated) {
    return { ok: false, error: "Subject not found or update not permitted." };
  }

  revalidateSubjectPaths(updated.slug);
  return {
    ok: true,
    message: updated.is_published
      ? `Published "${updated.name}".`
      : `Unpublished "${updated.name}".`,
  };
}

export async function deleteSubjectAction(
  id: string,
): Promise<SubjectMutationResult> {
  const verification = await verifyAdminUser().catch(() => null);
  if (!verification || verification.status !== "authorized") {
    return { ok: false, error: "Administrator access required." };
  }

  if (!UUID_PATTERN.test(id)) {
    return { ok: false, error: "Invalid subject identifier." };
  }

  const { supabase } = verification;

  const { data: existing, error: fetchError } = await supabase
    .from("subjects")
    .select("id, slug, name, is_published, is_sample")
    .eq("id", id)
    .eq("is_sample", false)
    .maybeSingle<
      Pick<SubjectRow, "id" | "slug" | "name" | "is_published" | "is_sample">
    >();

  if (fetchError) {
    console.error("Failed to load subject for deletion.");
    return { ok: false, error: "Unable to verify subject before deletion." };
  }

  if (!existing) {
    return { ok: false, error: "Subject not found." };
  }

  if (existing.is_published) {
    return {
      ok: false,
      error: "Unpublish this subject before deleting it.",
    };
  }

  const [unitsCount, materialsCount, youtubeCount] = await Promise.all([
    supabase
      .from("units")
      .select("id", { count: "exact", head: true })
      .eq("subject_id", existing.id),
    supabase
      .from("materials")
      .select("id", { count: "exact", head: true })
      .eq("subject_id", existing.id),
    supabase
      .from("youtube_resources")
      .select("id", { count: "exact", head: true })
      .eq("subject_id", existing.id),
  ]);

  if (unitsCount.error || materialsCount.error || youtubeCount.error) {
    console.error("Failed to count related records before subject deletion.");
    return {
      ok: false,
      error: "Unable to verify related resources before deletion.",
    };
  }

  const totalRelated =
    (unitsCount.count ?? 0) +
    (materialsCount.count ?? 0) +
    (youtubeCount.count ?? 0);

  if (totalRelated > 0) {
    return {
      ok: false,
      error:
        "Cannot delete subject while related units, materials, or YouTube resources exist.",
    };
  }

  const { data: deleted, error: deleteError } = await supabase
    .from("subjects")
    .delete()
    .eq("id", existing.id)
    .eq("is_published", false)
    .eq("is_sample", false)
    .select("id, slug, name")
    .maybeSingle<Pick<SubjectRow, "id" | "slug" | "name">>();

  if (deleteError) {
    console.error("Failed to delete subject.");
    return { ok: false, error: "Unable to delete subject." };
  }

  if (!deleted) {
    return {
      ok: false,
      error: "Subject could not be deleted. Refresh and try again.",
    };
  }

  revalidateSubjectPaths(deleted.slug);
  return { ok: true, message: `Deleted subject "${deleted.name}".` };
}
