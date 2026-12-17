const DEFAULT_ADMIN_PATH = "/admin";
const CONTROL_OR_WHITESPACE_PATTERN = /[\u0000-\u001f\u007f\s]/;
const ADMIN_PATH_PREFIX_PATTERN = /^\/admin($|[/?#])/;
const ADMIN_AUTH_PAGE_PATTERN =
  /^\/admin\/(login|forgot-password|reset-password)($|[/?#])/;

export function getSafeAdminRedirect(next: unknown): string {
  if (typeof next !== "string") {
    return DEFAULT_ADMIN_PATH;
  }

  if (next.length === 0 || next.length > 200) {
    return DEFAULT_ADMIN_PATH;
  }

  if (!ADMIN_PATH_PREFIX_PATTERN.test(next)) {
    return DEFAULT_ADMIN_PATH;
  }

  if (ADMIN_AUTH_PAGE_PATTERN.test(next)) {
    return DEFAULT_ADMIN_PATH;
  }

  const lower = next.toLowerCase();
  if (
    next.includes("//") ||
    next.includes("\\") ||
    next.includes("://") ||
    lower.includes("%2f") ||
    lower.includes("%5c") ||
    CONTROL_OR_WHITESPACE_PATTERN.test(next)
  ) {
    return DEFAULT_ADMIN_PATH;
  }

  return next;
}
