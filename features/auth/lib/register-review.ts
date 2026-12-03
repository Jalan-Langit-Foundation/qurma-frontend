import {
  formatWeightRange,
  resolvePackage,
  type QurbanPackage,
} from "@/features/packages";
import { getPaymentDeadline, type ProgramSchedule } from "@/features/program";
import {
  calculateDepositPlan,
  getStartMonthOptions,
  SAVINGS_POLICY,
  SAVINGS_PROGRAM,
  type DepositPlan,
  type YearMonth,
} from "@/features/savings";
import { formatRupiah } from "@/lib/format";
import { REGISTER_FIELDS } from "./schemas";

export function availableDepositCounts(monthsLeft: number): number[] {
  const counts = SAVINGS_PROGRAM.depositCountOptions.filter(
    (count) => count <= monthsLeft,
  );
  if (counts.length > 0) return counts;
  return monthsLeft >= 1 ? [monthsLeft] : [];
}

/** Jumlah setoran yang dipakai: pilihan pengguna bila masih tersedia. */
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

export interface PackageOptionView {
  value: string;
  label: string;
  description: string;
}

export interface RegisterReviewView {
  selected: QurbanPackage;
  packageOptions: PackageOptionView[];
  deadlineAt: string;
  depositCounts: number[];
  plannedCount: number | null;
  plan: DepositPlan | null;
}

interface RegisterReviewInput {
  packages: readonly QurbanPackage[];
  schedule: ProgramSchedule;
  currentMonth: YearMonth | null;
  packageId: string | null;
  depositCount: number;
}

/** Semua nilai Rekap Order dihitung di sini; komponen hanya menampilkan. */
export function buildRegisterReview({
  packages,
  schedule,
  currentMonth,
  packageId,
  depositCount,
}: RegisterReviewInput): RegisterReviewView {
  const selected = resolvePackage(packages, packageId);
  const deadline = getPaymentDeadline(schedule);

  const monthsLeft = currentMonth
    ? (getStartMonthOptions(currentMonth, schedule)[0]?.tenorMonths ?? 0)
    : Math.max(...SAVINGS_PROGRAM.depositCountOptions);
  const depositCounts = availableDepositCounts(monthsLeft);
  const plannedCount = resolvePlannedCount(depositCount, depositCounts);

  return {
    selected,
    packageOptions: packages.map((pkg) => ({
      value: pkg.id,
      label: pkg.name,
      description: `${formatWeightRange(pkg)} · ${formatRupiah(pkg.target)}`,
    })),
    deadlineAt: `${deadline.isEstimate ? "±" : ""}${deadline.dateLabel} pukul ${SAVINGS_POLICY.cutoffTime}`,
    depositCounts,
    plannedCount,
    plan: plannedCount
      ? calculateDepositPlan(selected.target, plannedCount)
      : null,
  };
}

export function pickAccountErrors(
  fieldErrors: Record<string, string> | undefined,
): Record<string, string> | null {
  const entries = Object.entries(fieldErrors ?? {}).filter(([field]) =>
    (REGISTER_FIELDS as readonly string[]).includes(field),
  );
  return entries.length > 0 ? Object.fromEntries(entries) : null;
}
