import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { verifyAdminUser } from "@/lib/auth/require-admin";
import { isValidStoragePath } from "@/lib/storage/paths";
import { STUDY_MATERIALS_BUCKET } from "@/lib/storage/pdf-validation";
import type {
  DbExamCategory,
  DbMaterialType,
  DbReviewStatus,
  MaterialRow,
  SubjectRow,
} from "@/types/database";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ALLOWED_FIELDS = new Set([
  "title",
  "description",
  "type",
  "examCategory",
  "reviewStatus",
]);

const VALID_MATERIAL_TYPES: ReadonlySet<DbMaterialType> = new Set([
  "pdf",
  "notes",
  "questions",
  "video",
  "other",
]);

const VALID_EXAM_CATEGORIES: ReadonlySet<DbExamCategory> = new Set([
  "cat1",
  "cat2",
  "semester",
  "unit",
  "preparation",
]);

const VALID_REVIEW_STATUSES: ReadonlySet<DbReviewStatus> = new Set([
  "reviewed",
  "unreviewed",
]);

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    },
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  let verification;
  try {
    verification = await verifyAdminUser();
  } catch {
    console.error("Failed to verify administrator session.");
    return jsonError("Unable to verify administrator session.", 500);
  }

  if (verification.status === "unauthenticated") {
    return jsonError("Authentication required.", 401);
  }

  if (verification.status === "forbidden") {
    return jsonError("Administrator access required.", 403);
  }

  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) {
    return jsonError("Invalid material identifier.", 400);
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  if (
    typeof rawBody !== "object" ||
    rawBody === null ||
    Array.isArray(rawBody)
  ) {
    return jsonError("Request body must be a JSON object.", 400);
  }

  const body = rawBody as Record<string, unknown>;
  for (const key of Object.keys(body)) {
    if (!ALLOWED_FIELDS.has(key)) {
      return jsonError("Unsupported field in request body.", 400);
    }
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (title.length === 0 || title.length > 200) {
    return jsonError("Title must be between 1 and 200 characters.", 400);
  }

  if (typeof body.description !== "string") {
    return jsonError("Description must be a string.", 400);
  }
  const description = body.description.trim();
  if (description.length > 2000) {
    return jsonError("Description must be 2000 characters or fewer.", 400);
  }

  const materialType =
    typeof body.type === "string"
      ? (body.type.trim() as DbMaterialType)
      : null;
  if (!materialType || !VALID_MATERIAL_TYPES.has(materialType)) {
    return jsonError("Please select a valid material type.", 400);
  }

  const examCategory =
    typeof body.examCategory === "string"
      ? (body.examCategory.trim() as DbExamCategory)
      : null;
  if (!examCategory || !VALID_EXAM_CATEGORIES.has(examCategory)) {
    return jsonError("Please select a valid exam category.", 400);
  }

  const reviewStatus =
    typeof body.reviewStatus === "string"
      ? (body.reviewStatus.trim() as DbReviewStatus)
      : null;
  if (!reviewStatus || !VALID_REVIEW_STATUSES.has(reviewStatus)) {
    return jsonError("Please select a valid review status.", 400);
  }

  const { supabase } = verification;

  const { data: existing, error: fetchError } = await supabase
    .from("materials")
    .select("id, subject_id, publication_status")
    .eq("id", id)
    .maybeSingle<
      Pick<MaterialRow, "id" | "subject_id" | "publication_status">
    >();

  if (fetchError) {
    console.error("Failed to fetch material for update.");
    return jsonError("Unable to load material record.", 500);
  }

  if (!existing) {
    return jsonError("Material not found.", 404);
  }

  if (
    existing.publication_status === "published" &&
    reviewStatus === "unreviewed"
  ) {
    return jsonError(
      "Published materials must remain reviewed until unpublished.",
      400,
    );
  }

  const updatePayload: {
    title: string;
    description: string;
    type: DbMaterialType;
    exam_category: DbExamCategory;
    review_status: DbReviewStatus;
    last_updated?: string;
  } = {
    title,
    description,
    type: materialType,
    exam_category: examCategory,
    review_status: reviewStatus,
  };

  if (existing.publication_status === "published") {
    updatePayload.last_updated = new Date().toISOString().slice(0, 10);
  }

  let updateQuery = supabase
    .from("materials")
    .update(updatePayload)
    .eq("id", existing.id);

  if (reviewStatus === "unreviewed") {
    updateQuery = updateQuery.neq("publication_status", "published");
  }

  const { data: updated, error: updateError } = await updateQuery
    .select(
      "id, title, description, type, exam_category, review_status, publication_status, last_updated",
    )
    .maybeSingle<
      Pick<
        MaterialRow,
        | "id"
        | "title"
        | "description"
        | "type"
        | "exam_category"
        | "review_status"
        | "publication_status"
        | "last_updated"
      >
    >();

  if (updateError) {
    console.error("Failed to update material metadata.");
    return jsonError("Failed to update material metadata.", 500);
  }

  if (!updated) {
    return jsonError(
      "Material state changed concurrently. Please refresh and try again.",
      409,
    );
  }

  if (updated.publication_status === "published") {
    const { data: subject } = await supabase
      .from("subjects")
      .select("slug")
      .eq("id", existing.subject_id)
      .maybeSingle<Pick<SubjectRow, "slug">>();

    revalidatePath("/");
    revalidatePath("/subjects");
    if (subject?.slug) {
      revalidatePath(`/subjects/${subject.slug}`);
      revalidatePath(`/subjects/${subject.slug}/revise`);
    }
  }

  return NextResponse.json(
    {
      material: {
        id: updated.id,
        title: updated.title,
        description: updated.description,
        type: updated.type,
        examCategory: updated.exam_category,
        reviewStatus: updated.review_status,
        publicationStatus: updated.publication_status,
        lastUpdated: updated.last_updated,
      },
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  let verification;
  try {
    verification = await verifyAdminUser();
  } catch {
    console.error("Failed to verify administrator session.");
    return jsonError("Unable to verify administrator session.", 500);
  }

  if (verification.status === "unauthenticated") {
    return jsonError("Authentication required.", 401);
  }

  if (verification.status === "forbidden") {
    return jsonError("Administrator access required.", 403);
  }

  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) {
    return jsonError("Invalid material identifier.", 400);
  }

  const { supabase } = verification;

  const { data: existing, error: fetchError } = await supabase
    .from("materials")
    .select("id, subject_id, storage_path, publication_status")
    .eq("id", id)
    .maybeSingle<
      Pick<
        MaterialRow,
        "id" | "subject_id" | "storage_path" | "publication_status"
      >
    >();

  if (fetchError) {
    console.error("Failed to fetch material for deletion.");
    return jsonError("Unable to load material record.", 500);
  }

  if (!existing) {
    return jsonError("Material not found.", 404);
  }

  const { data: subject, error: subjectError } = await supabase
    .from("subjects")
    .select("slug")
    .eq("id", existing.subject_id)
    .maybeSingle<Pick<SubjectRow, "slug">>();

  if (existing.storage_path !== null) {
    if (subjectError) {
      console.error("Failed to verify subject for material deletion.");
      return jsonError("Unable to verify material subject.", 500);
    }

    if (!subject?.slug) {
      console.error("Missing subject slug for material deletion.");
      return jsonError(
        "Unable to verify material subject before deletion.",
        409,
      );
    }
  }

  const { data: deleted, error: deleteError } = await supabase
    .from("materials")
    .delete()
    .eq("id", existing.id)
    .select("id")
    .maybeSingle<Pick<MaterialRow, "id">>();

  if (deleteError) {
    console.error("Failed to delete material record.");
    return jsonError(
      "Unable to delete material record due to a database constraint.",
      409,
    );
  }

  if (!deleted) {
    return jsonError("Material not found.", 404);
  }

  let cleanupWarning: string | undefined;
  if (
    existing.storage_path &&
    subject?.slug &&
    isValidStoragePath(existing.storage_path) &&
    existing.storage_path.startsWith(`${subject.slug}/`)
  ) {
    const { error: removeError } = await supabase.storage
      .from(STUDY_MATERIALS_BUCKET)
      .remove([existing.storage_path]);

    if (removeError) {
      console.error("Failed to remove Storage PDF after material deletion.");
      cleanupWarning =
        "Material deleted, but its PDF file could not be removed from storage.";
    }
  }

  if (existing.publication_status === "published") {
    revalidatePath("/");
    revalidatePath("/subjects");
    if (subject?.slug) {
      revalidatePath(`/subjects/${subject.slug}`);
      revalidatePath(`/subjects/${subject.slug}/revise`);
    }
  }

  return NextResponse.json(
    {
      deletedId: deleted.id,
      ...(cleanupWarning ? { warning: cleanupWarning } : {}),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
