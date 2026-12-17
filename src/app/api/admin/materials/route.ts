import { NextResponse } from "next/server";
import { verifyAdminUser } from "@/lib/auth/require-admin";
import { isValidStoragePath } from "@/lib/storage/paths";
import type {
  DbExamCategory,
  DbMaterialType,
  MaterialRow,
  SubjectRow,
  UnitRow,
} from "@/types/database";

const STUDY_MATERIALS_BUCKET = "study-materials";
const MAX_PDF_BYTES = 49 * 1024 * 1024;
const PDF_MAGIC_BYTES = [0x25, 0x50, 0x44, 0x46, 0x2d] as const; // %PDF-

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const VALID_MATERIAL_TYPES: ReadonlySet<DbMaterialType> = new Set([
  "pdf",
  "notes",
  "questions",
  "other",
]);

const VALID_EXAM_CATEGORIES: ReadonlySet<DbExamCategory> = new Set([
  "cat1",
  "cat2",
  "semester",
  "unit",
  "preparation",
]);

function hasPdfSignature(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < PDF_MAGIC_BYTES.length) {
    return false;
  }
  const header = new Uint8Array(buffer, 0, PDF_MAGIC_BYTES.length);
  return PDF_MAGIC_BYTES.every((byte, index) => header[index] === byte);
}

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    },
  );
}

export async function POST(request: Request): Promise<NextResponse> {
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

  const { supabase } = verification;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Invalid multipart form submission.", 400);
  }

  const subjectIdRaw = formData.get("subjectId");
  const unitIdRaw = formData.get("unitId");
  const titleRaw = formData.get("title");
  const descriptionRaw = formData.get("description");
  const typeRaw = formData.get("type");
  const examCategoryRaw = formData.get("examCategory");
  const fileEntry = formData.get("file");

  const subjectId = typeof subjectIdRaw === "string" ? subjectIdRaw.trim() : "";
  if (!UUID_PATTERN.test(subjectId)) {
    return jsonError("Please select a valid subject.", 400);
  }

  const unitIdValue = typeof unitIdRaw === "string" ? unitIdRaw.trim() : "";
  const unitId = unitIdValue.length > 0 ? unitIdValue : null;
  if (unitId !== null && !UUID_PATTERN.test(unitId)) {
    return jsonError("Please select a valid unit.", 400);
  }

  const title = typeof titleRaw === "string" ? titleRaw.trim() : "";
  if (title.length === 0 || title.length > 200) {
    return jsonError("Title must be between 1 and 200 characters.", 400);
  }

  const description =
    typeof descriptionRaw === "string" ? descriptionRaw.trim() : "";
  if (description.length > 2000) {
    return jsonError("Description must be 2000 characters or fewer.", 400);
  }

  const materialType =
    typeof typeRaw === "string" ? (typeRaw.trim() as DbMaterialType) : null;
  if (!materialType || !VALID_MATERIAL_TYPES.has(materialType)) {
    return jsonError("Please select a valid material type.", 400);
  }

  const examCategory =
    typeof examCategoryRaw === "string"
      ? (examCategoryRaw.trim() as DbExamCategory)
      : null;
  if (!examCategory || !VALID_EXAM_CATEGORIES.has(examCategory)) {
    return jsonError("Please select a valid exam category.", 400);
  }

  if (!(fileEntry instanceof File)) {
    return jsonError("Please attach a PDF file.", 400);
  }

  if (fileEntry.size <= 0) {
    return jsonError("The uploaded PDF file cannot be empty.", 400);
  }

  if (fileEntry.size > MAX_PDF_BYTES) {
    return jsonError("The uploaded PDF exceeds the 49 MB limit.", 400);
  }

  if (fileEntry.type !== "application/pdf") {
    return jsonError("Only application/pdf files are allowed.", 400);
  }

  if (!fileEntry.name.toLowerCase().endsWith(".pdf")) {
    return jsonError("Uploaded file must have a .pdf extension.", 400);
  }

  let fileBuffer: ArrayBuffer;
  try {
    fileBuffer = await fileEntry.arrayBuffer();
  } catch {
    return jsonError("Unable to read the uploaded PDF file.", 400);
  }

  if (!hasPdfSignature(fileBuffer)) {
    return jsonError("The uploaded file is not a valid PDF document.", 400);
  }

  const { data: subject, error: subjectError } = await supabase
    .from("subjects")
    .select("id, slug")
    .eq("id", subjectId)
    .maybeSingle<Pick<SubjectRow, "id" | "slug">>();

  if (subjectError) {
    console.error("Failed to verify subject during material upload.");
    return jsonError("Unable to verify selected subject.", 500);
  }

  if (!subject) {
    return jsonError("Selected subject was not found.", 404);
  }

  if (unitId !== null) {
    const { data: unit, error: unitError } = await supabase
      .from("units")
      .select("id")
      .eq("id", unitId)
      .eq("subject_id", subject.id)
      .maybeSingle<Pick<UnitRow, "id">>();

    if (unitError) {
      console.error("Failed to verify unit during material upload.");
      return jsonError("Unable to verify selected unit.", 500);
    }

    if (!unit) {
      return jsonError(
        "Selected unit does not belong to the selected subject.",
        400,
      );
    }
  }

  const storagePath = `${subject.slug}/${crypto.randomUUID()}.pdf`;
  if (!isValidStoragePath(storagePath)) {
    console.error("Generated storage path failed validation.");
    return jsonError("Unable to prepare storage path for upload.", 500);
  }

  const { error: uploadError } = await supabase.storage
    .from(STUDY_MATERIALS_BUCKET)
    .upload(storagePath, fileBuffer, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) {
    console.error("Storage upload failed for material.");
    return jsonError("Failed to upload PDF file to storage.", 500);
  }

  const todayDate = new Date().toISOString().slice(0, 10);

  const { data: insertedMaterial, error: insertError } = await supabase
    .from("materials")
    .insert({
      subject_id: subject.id,
      unit_id: unitId,
      title,
      type: materialType,
      description,
      exam_category: examCategory,
      review_status: "unreviewed",
      publication_status: "draft",
      last_updated: todayDate,
      storage_path: storagePath,
      external_url: null,
    })
    .select("id, title, review_status, publication_status")
    .single<
      Pick<
        MaterialRow,
        "id" | "title" | "review_status" | "publication_status"
      >
    >();

  if (insertError || !insertedMaterial) {
    console.error("Database insert failed after Storage upload; attempting cleanup.");
    const { error: cleanupError } = await supabase.storage
      .from(STUDY_MATERIALS_BUCKET)
      .remove([storagePath]);

    if (cleanupError) {
      console.error("Storage cleanup failed after material insert error.");
      return jsonError(
        "Failed to save material record, and automatic file cleanup failed. Please contact an administrator.",
        500,
      );
    }

    return jsonError("Failed to save material record. Upload was rolled back.", 500);
  }

  return NextResponse.json(
    {
      material: {
        id: insertedMaterial.id,
        title: insertedMaterial.title,
        reviewStatus: insertedMaterial.review_status,
        publicationStatus: insertedMaterial.publication_status,
      },
    },
    {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
