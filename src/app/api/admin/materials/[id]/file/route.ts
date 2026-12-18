import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminUser } from "@/lib/auth/require-admin";
import { isValidStoragePath } from "@/lib/storage/paths";
import {
  STUDY_MATERIALS_BUCKET,
  validateUploadedPdf,
} from "@/lib/storage/pdf-validation";
import type { MaterialRow, SubjectRow } from "@/types/database";

export const dynamic = "force-dynamic";

const SIGNED_URL_EXPIRY_SECONDS = 120;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    },
  );
}

export async function GET(
  request: NextRequest,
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
    return jsonError("Material not found.", 404);
  }

  const { supabase } = verification;

  const { data: material, error: materialError } = await supabase
    .from("materials")
    .select("id, storage_path")
    .eq("id", id)
    .maybeSingle<Pick<MaterialRow, "id" | "storage_path">>();

  if (materialError) {
    console.error("Failed to look up material for admin preview.");
    return jsonError("Unable to retrieve material.", 503);
  }

  if (!material) {
    return jsonError("Material not found.", 404);
  }

  if (!isValidStoragePath(material.storage_path)) {
    return jsonError("File not found.", 404);
  }

  const isDownload = request.nextUrl.searchParams.get("download") === "1";

  const { data: signedData, error: signedError } = await supabase.storage
    .from(STUDY_MATERIALS_BUCKET)
    .createSignedUrl(
      material.storage_path,
      SIGNED_URL_EXPIRY_SECONDS,
      isDownload ? { download: true } : undefined,
    );

  if (signedError || !signedData?.signedUrl) {
    console.error("Failed to create signed URL for admin preview.");
    return jsonError("File not found.", 404);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    console.error("Supabase URL is not configured.");
    return jsonError("File service unavailable.", 503);
  }

  try {
    const expectedHost = new URL(supabaseUrl).host;
    const signedUrl = new URL(signedData.signedUrl);

    if (
      (signedUrl.protocol !== "https:" && signedUrl.protocol !== "http:") ||
      signedUrl.host !== expectedHost
    ) {
      console.error("Signed URL host validation failed.");
      return jsonError("File service unavailable.", 503);
    }

    return NextResponse.redirect(signedUrl, {
      status: 302,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch {
    console.error("Signed URL validation failed.");
    return jsonError("File service unavailable.", 503);
  }
}

export async function PUT(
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

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Invalid multipart form submission.", 400);
  }

  const pdfResult = await validateUploadedPdf(formData.get("file"));
  if (!pdfResult.ok) {
    return jsonError(pdfResult.error, 400);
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
    console.error("Failed to fetch material for PDF replacement.");
    return jsonError("Unable to load material record.", 500);
  }

  if (!existing) {
    return jsonError("Material not found.", 404);
  }

  const { data: subject, error: subjectError } = await supabase
    .from("subjects")
    .select("id, slug")
    .eq("id", existing.subject_id)
    .maybeSingle<Pick<SubjectRow, "id" | "slug">>();

  if (subjectError) {
    console.error("Failed to verify subject for PDF replacement.");
    return jsonError("Unable to verify material subject.", 500);
  }

  if (!subject) {
    return jsonError("Material subject was not found.", 404);
  }

  const newStoragePath = `${subject.slug}/${crypto.randomUUID()}.pdf`;
  if (!isValidStoragePath(newStoragePath)) {
    console.error("Generated storage path failed validation.");
    return jsonError("Unable to prepare storage path for replacement.", 500);
  }

  const { error: uploadError } = await supabase.storage
    .from(STUDY_MATERIALS_BUCKET)
    .upload(newStoragePath, pdfResult.buffer, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) {
    console.error("Replacement PDF upload failed.");
    return jsonError("Failed to upload replacement PDF.", 500);
  }

  const updateFields: { storage_path: string; last_updated?: string } = {
    storage_path: newStoragePath,
  };

  if (existing.publication_status === "published") {
    updateFields.last_updated = new Date().toISOString().slice(0, 10);
  }

  let updateQuery = supabase
    .from("materials")
    .update(updateFields)
    .eq("id", existing.id);

  if (existing.storage_path !== null) {
    updateQuery = updateQuery.eq("storage_path", existing.storage_path);
  } else {
    updateQuery = updateQuery.is("storage_path", null);
  }

  const { data: updated, error: updateError } = await updateQuery
    .select("id, title, last_updated")
    .maybeSingle<Pick<MaterialRow, "id" | "title" | "last_updated">>();

  if (updateError) {
    console.error(
      "Database update failed after replacement upload; attempting cleanup.",
    );
    const { error: rollbackError } = await supabase.storage
      .from(STUDY_MATERIALS_BUCKET)
      .remove([newStoragePath]);

    if (rollbackError) {
      console.error("Cleanup of replacement PDF failed after DB error.");
      return jsonError(
        "Failed to update material record, and automatic file cleanup failed.",
        500,
      );
    }

    return jsonError(
      "Failed to update material record. Replacement upload was rolled back.",
      500,
    );
  }

  if (!updated) {
    const { error: rollbackError } = await supabase.storage
      .from(STUDY_MATERIALS_BUCKET)
      .remove([newStoragePath]);

    if (rollbackError) {
      console.error(
        "Cleanup of replacement PDF failed after concurrent modification.",
      );
      return jsonError(
        "Material was modified concurrently, and automatic cleanup of the replacement upload failed.",
        409,
      );
    }

    return jsonError(
      "Material was modified concurrently. Please refresh and try again.",
      409,
    );
  }

  let cleanupWarning: string | undefined;
  if (
    existing.storage_path &&
    existing.storage_path !== newStoragePath &&
    isValidStoragePath(existing.storage_path)
  ) {
    const { error: oldRemoveError } = await supabase.storage
      .from(STUDY_MATERIALS_BUCKET)
      .remove([existing.storage_path]);

    if (oldRemoveError) {
      console.error("Failed to remove previous PDF after replacement.");
      cleanupWarning =
        "PDF replaced, but the previous file could not be removed automatically.";
    }
  }

  if (existing.publication_status === "published") {
    revalidatePath("/");
    revalidatePath("/subjects");
    revalidatePath(`/subjects/${subject.slug}`);
    revalidatePath(`/subjects/${subject.slug}/revise`);
  }

  return NextResponse.json(
    {
      material: {
        id: updated.id,
        title: updated.title,
        lastUpdated: updated.last_updated,
        hasPdf: true,
      },
      ...(cleanupWarning ? { warning: cleanupWarning } : {}),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
