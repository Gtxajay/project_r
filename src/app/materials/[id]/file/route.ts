import { NextRequest, NextResponse } from "next/server";
import { isValidStoragePath } from "@/lib/storage/paths";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { MaterialRow } from "@/types/database";

export const dynamic = "force-dynamic";

const STUDY_MATERIALS_BUCKET = "study-materials";
const SIGNED_URL_EXPIRY_SECONDS = 120;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function errorResponse(message: string, status: 404 | 503): NextResponse {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await context.params;

  if (!UUID_PATTERN.test(id)) {
    return errorResponse("Material not found.", 404);
  }

  let supabase;
  try {
    supabase = getSupabaseServerClient();
  } catch {
    console.error("Supabase client is not configured.");
    return errorResponse("File service unavailable.", 503);
  }

  const { data: material, error: materialError } = await supabase
    .from("materials")
    .select("id, storage_path, publication_status")
    .eq("id", id)
    .eq("publication_status", "published")
    .maybeSingle<
      Pick<MaterialRow, "id" | "storage_path" | "publication_status">
    >();

  if (materialError) {
    console.error("Failed to look up published material.");
    return errorResponse("Unable to retrieve material.", 503);
  }

  if (!material || material.publication_status !== "published") {
    return errorResponse("Material not found.", 404);
  }

  if (!isValidStoragePath(material.storage_path)) {
    return errorResponse("File not found.", 404);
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
    console.error("Failed to create signed URL for material.");
    return errorResponse("File not found.", 404);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    console.error("Supabase URL is not configured.");
    return errorResponse("File service unavailable.", 503);
  }

  try {
    const expectedHost = new URL(supabaseUrl).host;
    const signedUrl = new URL(signedData.signedUrl);

    if (
      (signedUrl.protocol !== "https:" && signedUrl.protocol !== "http:") ||
      signedUrl.host !== expectedHost
    ) {
      console.error("Signed URL host validation failed.");
      return errorResponse("File service unavailable.", 503);
    }

    return NextResponse.redirect(signedUrl, {
      status: 302,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch {
    console.error("Signed URL validation failed.");
    return errorResponse("File service unavailable.", 503);
  }
}
