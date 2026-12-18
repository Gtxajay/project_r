import { createHash, createHmac, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { DbReportReason } from "@/types/database";

export const dynamic = "force-dynamic";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HMAC_SECRET_PATTERN = /^[0-9a-f]{64}$/;
const MAX_DESCRIPTION_LENGTH = 500;

const ALLOWED_FIELDS = new Set([
  "materialId",
  "reason",
  "description",
  "website",
]);

const VALID_REPORT_REASONS: ReadonlySet<DbReportReason> = new Set([
  "incorrect_content",
  "outdated_material",
  "broken_pdf",
  "wrong_subject_unit",
  "other",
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

function canonicalizeDescription(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/^[ \t\n\r\f\v]+|[ \t\n\r\f\v]+$/g, "");
}

function parseFirstValidIp(headerValue: string | null): string | null {
  if (!headerValue) return null;
  const candidate = headerValue.split(",")[0]?.trim() ?? "";
  if (!candidate || isIP(candidate) === 0) {
    return null;
  }
  return candidate;
}

function resolveClientIp(request: Request): string | null {
  const vercelIp = parseFirstValidIp(
    request.headers.get("x-vercel-forwarded-for"),
  );
  if (vercelIp) {
    return vercelIp;
  }

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  const realIp = parseFirstValidIp(request.headers.get("x-real-ip"));
  return realIp ?? "127.0.0.1";
}

export async function POST(request: Request): Promise<NextResponse> {
  const secret = process.env.REPORT_HMAC_SECRET ?? "";
  if (!HMAC_SECRET_PATTERN.test(secret)) {
    console.error("Report signing secret is missing or malformed.");
    return jsonError("Report service is temporarily unavailable.", 503);
  }

  let parsedBody: unknown;
  try {
    parsedBody = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  if (
    !parsedBody ||
    typeof parsedBody !== "object" ||
    Array.isArray(parsedBody)
  ) {
    return jsonError("Request body must be a JSON object.", 400);
  }

  const body = parsedBody as Record<string, unknown>;
  for (const key of Object.keys(body)) {
    if (!ALLOWED_FIELDS.has(key)) {
      return jsonError("Request contains unsupported fields.", 400);
    }
  }

  if (body.website !== undefined) {
    if (typeof body.website !== "string") {
      return jsonError("Invalid request.", 400);
    }
    if (body.website.trim().length > 0) {
      return NextResponse.json(
        { ok: true },
        {
          status: 201,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }
  }

  const rawMaterialId =
    typeof body.materialId === "string" ? body.materialId.trim() : "";
  if (!UUID_PATTERN.test(rawMaterialId)) {
    return jsonError("Please select a valid study material.", 400);
  }
  const materialId = rawMaterialId.toLowerCase();

  const rawReason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (!VALID_REPORT_REASONS.has(rawReason as DbReportReason)) {
    return jsonError("Please select a valid report reason.", 400);
  }
  const reason = rawReason as DbReportReason;

  if (body.description !== undefined && typeof body.description !== "string") {
    return jsonError("Description must be plain text.", 400);
  }

  const cleanDescription = canonicalizeDescription(
    typeof body.description === "string" ? body.description : "",
  );
  if (cleanDescription.length > MAX_DESCRIPTION_LENGTH) {
    return jsonError("Description must be 500 characters or fewer.", 400);
  }

  const clientIp = resolveClientIp(request);
  if (!clientIp) {
    console.error("Trusted client IP header unavailable for report submission.");
    return jsonError("Report service is temporarily unavailable.", 503);
  }

  const reporterHash = createHmac("sha256", secret)
    .update(clientIp, "utf8")
    .digest("hex");
  const descriptionHash = createHash("sha256")
    .update(cleanDescription, "utf8")
    .digest("hex");
  const issuedAt = Math.floor(Date.now() / 1000);
  const nonce = randomUUID();

  const payload = `${materialId}:${reason}:${descriptionHash}:${reporterHash}:${issuedAt}:${nonce}`;
  const signature = createHmac("sha256", secret)
    .update(payload, "utf8")
    .digest("hex");

  let supabase;
  try {
    supabase = getSupabaseServerClient();
  } catch {
    console.error("Supabase public client is not configured.");
    return jsonError("Report service is temporarily unavailable.", 503);
  }

  const { error } = await supabase.rpc("submit_material_report", {
    p_material_id: materialId,
    p_reason: reason,
    p_description: cleanDescription,
    p_reporter_hash: reporterHash,
    p_issued_at: issuedAt,
    p_nonce: nonce,
    p_signature: signature,
  });

  if (error) {
    switch (error.code) {
      case "23505":
        return jsonError("You have already reported this material.", 409);
      case "P0001":
        return jsonError(
          "Too many reports submitted. Please try again later.",
          429,
        );
      case "P0002":
        return jsonError("Material not found.", 404);
      case "22023":
        return jsonError("Invalid report details.", 400);
      default:
        console.error("Failed to submit material report.", {
          code: error.code,
        });
        return jsonError("Unable to submit report right now.", 500);
    }
  }

  return NextResponse.json(
    { ok: true },
    {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
