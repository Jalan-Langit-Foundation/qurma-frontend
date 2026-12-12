const MIN_SECONDS = 1;
const MAX_SECONDS = 15 * 60;

export const DEFAULT_RETRY_AFTER_SECONDS = 60;

export function parseRetryAfter(
  value: string | null | undefined,
  now: number = Date.now(),
): number | null {
  const text = value?.trim();
  if (!text) return null;

  const seconds = /^\d+$/.test(text)
    ? Number(text)
    : Math.ceil((Date.parse(text) - now) / 1000);
  if (!Number.isFinite(seconds)) return null;

  return Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, seconds));
}
