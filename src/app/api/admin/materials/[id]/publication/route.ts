import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { verifyAdminUser } from "@/lib/auth/require-admin";
import type {
  DbPublicationStatus,
  MaterialRow,
  SubjectRow,
} from "@/types/database";

type PublicationAction = "publish" | "unpublish";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ALLOWED_FIELDS = new Set(["action"]);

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

  const action =
    body.action === "publish" || body.action === "unpublish"
      ? (body.action as PublicationAction)
      : null;
  if (!action) {
    return jsonError("Action must be 'publish' or 'unpublish'.", 400);
  }

  const { supabase } = verification;

  const { data: existing, error: fetchError } = await supabase
    .from("materials")
    .select("id, subject_id, publication_status, review_status")
    .eq("id", id)
    .maybeSingle<
      Pick<
        MaterialRow,
        "id" | "subject_id" | "publication_status" | "review_status"
      >
    >();

  if (fetchError) {
    console.error("Failed to fetch material for publication update.");
    return jsonError("Unable to load material record.", 500);
  }

  if (!existing) {
    return jsonError("Material not found.", 404);
  }

  if (action === "publish") {
    if (existing.publication_status === "published") {
      return jsonError("Material is already published.", 409);
    }

    if (existing.review_status !== "reviewed") {
      return jsonError("Only reviewed materials can be published.", 400);
    }

    const todayDate = new Date().toISOString().slice(0, 10);

    const { data: updated, error: updateError } = await supabase
      .from("materials")
      .update({
        publication_status: "published" satisfies DbPublicationStatus,
        last_updated: todayDate,
      })
      .eq("id", existing.id)
      .eq("review_status", "reviewed")
      .neq("publication_status", "published")
      .select("id, title, publication_status, review_status, last_updated")
      .maybeSingle<
        Pick<
          MaterialRow,
          | "id"
          | "title"
          | "publication_status"
          | "review_status"
          | "last_updated"
        >
      >();

    if (updateError) {
      console.error("Failed to publish material.");
      return jsonError("Failed to publish material.", 500);
    }

    if (!updated) {
      return jsonError(
        "Material state changed concurrently. Please refresh and try again.",
        409,
      );
    }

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

    return NextResponse.json(
      {
        material: {
          id: updated.id,
          title: updated.title,
          publicationStatus: updated.publication_status,
          reviewStatus: updated.review_status,
          lastUpdated: updated.last_updated,
        },
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  // action === "unpublish"
  if (existing.publication_status !== "published") {
    return jsonError("Only published materials can be unpublished.", 409);
  }

  const { data: updated, error: updateError } = await supabase
    .from("materials")
    .update({
      publication_status: "draft" satisfies DbPublicationStatus,
    })
    .eq("id", existing.id)
    .eq("publication_status", "published")
    .select("id, title, publication_status, review_status, last_updated")
    .maybeSingle<
      Pick<
        MaterialRow,
        "id" | "title" | "publication_status" | "review_status" | "last_updated"
      >
    >();

  if (updateError) {
    console.error("Failed to unpublish material.");
    return jsonError("Failed to unpublish material.", 500);
  }

  if (!updated) {
    return jsonError(
      "Material state changed concurrently. Please refresh and try again.",
      409,
    );
  }

  const { data: subject } = await supabase
    .from("subjects")
    .select("slug")
    .eq("id", existing.subject_id)
    .maybeSingle<Pick<SubjectRow, "slug">>();

  revalidatePath("/");
  revalidatePath("/subjects");
  if (subject?.slug) {
    revalidatePath(`/subjects/${subject.slug}`);
  }

  return NextResponse.json(
    {
      material: {
        id: updated.id,
        title: updated.title,
        publicationStatus: updated.publication_status,
        reviewStatus: updated.review_status,
        lastUpdated: updated.last_updated,
      },
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
