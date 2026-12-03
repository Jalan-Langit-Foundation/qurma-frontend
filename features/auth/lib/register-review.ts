import { SAVINGS_PROGRAM } from "@/features/savings";

export function availableDepositCounts(monthsLeft: number): number[] {
  const counts = SAVINGS_PROGRAM.depositCountOptions.filter(
    (count) => count <= monthsLeft,
  );
  if (counts.length > 0) return counts;
  return monthsLeft >= 1 ? [monthsLeft] : [];
}

export function resolvePlannedCount(
  requested: number,
  available: readonly number[],
): number | null {
  if (available.includes(requested)) return requested;
  return available.at(-1) ?? null;
}

export function formatConsentTime(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}
