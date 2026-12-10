const NAVIGATION_DIGEST_PREFIXES = [
  "NEXT_REDIRECT",
  "NEXT_HTTP_ERROR_FALLBACK",
] as const;

export function isNavigationError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const { digest } = error as { digest?: unknown };
  return (
    typeof digest === "string" &&
    NAVIGATION_DIGEST_PREFIXES.some((prefix) => digest.startsWith(prefix))
  );
}
