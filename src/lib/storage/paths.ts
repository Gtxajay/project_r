const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;

export function isValidStoragePath(
  storagePath: string | null | undefined,
): storagePath is string {
  if (typeof storagePath !== "string") {
    return false;
  }

  if (
    storagePath.length === 0 ||
    storagePath.length > 300 ||
    storagePath !== storagePath.trim()
  ) {
    return false;
  }

  if (
    storagePath.startsWith("/") ||
    storagePath.includes("..") ||
    storagePath.includes("\\") ||
    storagePath.includes("//") ||
    CONTROL_CHAR_PATTERN.test(storagePath)
  ) {
    return false;
  }

  return storagePath.endsWith(".pdf");
}
