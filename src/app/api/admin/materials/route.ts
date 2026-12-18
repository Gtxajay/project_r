import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { verifyAdminUser } from "@/lib/auth/require-admin";
import { isValidStoragePath } from "@/lib/storage/paths";
import {
  STUDY_MATERIALS_BUCKET,
  validateUploadedPdf,
} from "@/lib/storage/pdf-validation";
import type {
  DbExamCategory,
  DbMaterialType,
  MaterialRow,
  SubjectRow,
  UnitRow,
} from "@/types/database";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type UploadIntent = "draft" | "publish";

const VALID_INTENTS: ReadonlySet<UploadIntent> = new Set(["draft", "publish"]);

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

  const intentRaw = formData.get("intent");
  let intent: UploadIntent = "draft";
  if (intentRaw !== null) {
    if (typeof intentRaw !== "string") {
      return jsonError("Invalid upload intent.", 400);
    }
    const trimmedIntent = intentRaw.trim();
    if (trimmedIntent.length > 0) {
      if (!VALID_INTENTS.has(trimmedIntent as UploadIntent)) {
        return jsonError("Invalid upload intent.", 400);
      }
      intent = trimmedIntent as UploadIntent;
    }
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

  const pdfResult = await validateUploadedPdf(fileEntry);
  if (!pdfResult.ok) {
    return jsonError(pdfResult.error, 400);
  }

  const { data: subject, error: subjectError } = await supabase
    .from("subjects")
    .select("id, slug, name")
    .eq("id", subjectId)
    .maybeSingle<Pick<SubjectRow, "id" | "slug" | "name">>();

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
    .upload(storagePath, pdfResult.buffer, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) {
    console.error("Storage upload failed for material.");
    return jsonError("Failed to upload PDF file to storage.", 500);
  }

  const todayDate = new Date().toISOString().slice(0, 10);

  let savedMaterial: Pick<
    MaterialRow,
    "id" | "title" | "review_status" | "publication_status"
  > | null = null;

  if (intent === "publish") {
    const { data: directInserted, error: directError } = await supabase
      .from("materials")
      .insert({
        subject_id: subject.id,
        unit_id: unitId,
        title,
        type: materialType,
        description,
        exam_category: examCategory,
        review_status: "reviewed",
        publication_status: "published",
        last_updated: todayDate,
        storage_path: storagePath,
        external_url: null,
      })
      .select("id, title, review_status, publication_status")
      .maybeSingle<
        Pick<
          MaterialRow,
          "id" | "title" | "review_status" | "publication_status"
        >
      >();

    if (!directError && directInserted) {
      savedMaterial = directInserted;
    } else if (directError?.code === "42501") {
      // Fallback: insert as draft/unreviewed, then review + publish via update.
      const { data: draftRow, error: draftError } = await supabase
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
        .select("id")
        .maybeSingle<Pick<MaterialRow, "id">>();

      if (!draftError && draftRow) {
        const { data: publishedRow, error: publishError } = await supabase
          .from("materials")
          .update({
            review_status: "reviewed",
            publication_status: "published",
            last_updated: todayDate,
          })
          .eq("id", draftRow.id)
          .select("id, title, review_status, publication_status")
          .maybeSingle<
            Pick<
              MaterialRow,
              "id" | "title" | "review_status" | "publication_status"
            >
          >();

        if (!publishError && publishedRow) {
          savedMaterial = publishedRow;
        } else {
          await supabase.from("materials").delete().eq("id", draftRow.id);
        }
      }
    }
  } else {
    const { data: insertedDraft, error: insertError } = await supabase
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
      .maybeSingle<
        Pick<
          MaterialRow,
          "id" | "title" | "review_status" | "publication_status"
        >
      >();

    if (!insertError && insertedDraft) {
      savedMaterial = insertedDraft;
    }
  }

  if (!savedMaterial) {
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

    return jsonError(
      intent === "publish"
        ? "Failed to save and publish material. Upload was rolled back."
        : "Failed to save material record. Upload was rolled back.",
      500,
    );
  }

  revalidatePath("/admin");
  revalidatePath("/admin/materials");

  if (intent === "publish") {
    revalidatePath("/");
    revalidatePath("/subjects");
    revalidatePath(`/subjects/${subject.slug}`);
    revalidatePath(`/subjects/${subject.slug}/revise`);
  }

  return NextResponse.json(
    {
      material: {
        id: savedMaterial.id,
        title: savedMaterial.title,
        reviewStatus: savedMaterial.review_status,
        publicationStatus: savedMaterial.publication_status,
        subjectSlug: subject.slug,
        subjectName: subject.name,
      },
    },
    {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
