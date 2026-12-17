export const STUDY_MATERIALS_BUCKET = "study-materials";
export const MAX_PDF_BYTES = 49 * 1024 * 1024;
const PDF_MAGIC_BYTES = [0x25, 0x50, 0x44, 0x46, 0x2d] as const; // %PDF-

function hasPdfSignature(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < PDF_MAGIC_BYTES.length) {
    return false;
  }
  const header = new Uint8Array(buffer, 0, PDF_MAGIC_BYTES.length);
  return PDF_MAGIC_BYTES.every((byte, index) => header[index] === byte);
}

export async function validateUploadedPdf(
  fileEntry: FormDataEntryValue | null,
): Promise<{ ok: true; buffer: ArrayBuffer } | { ok: false; error: string }> {
  if (!(fileEntry instanceof File)) {
    return { ok: false, error: "Please attach a PDF file." };
  }

  if (fileEntry.size <= 0) {
    return { ok: false, error: "The uploaded PDF file cannot be empty." };
  }

  if (fileEntry.size > MAX_PDF_BYTES) {
    return { ok: false, error: "The uploaded PDF exceeds the 49 MB limit." };
  }

  if (fileEntry.type !== "application/pdf") {
    return { ok: false, error: "Only application/pdf files are allowed." };
  }

  if (!fileEntry.name.toLowerCase().endsWith(".pdf")) {
    return { ok: false, error: "Uploaded file must have a .pdf extension." };
  }

  let buffer: ArrayBuffer;
  try {
    buffer = await fileEntry.arrayBuffer();
  } catch {
    return { ok: false, error: "Unable to read the uploaded PDF file." };
  }

  if (!hasPdfSignature(buffer)) {
    return {
      ok: false,
      error: "The uploaded file is not a valid PDF document.",
    };
  }

  return { ok: true, buffer };
}
