import type { PaymentSubmission } from "@/features/payments";
import type { QurbanPackage } from "@/features/packages";
import {
  formatYearMonth,
  formatYearMonthShort,
  getSavingStatus,
  SAVINGS_PROGRAM,
  type Saving,
  type SavingLedger,
  type SavingStatusTone,
} from "@/features/savings";
import { formatRupiah } from "@/lib/format";
import {
  buildSavingCta,
  type DashboardCta,
  type DashboardMember,
} from "./dashboard-cta";
import { buildGaugeView, type GaugeView } from "./view/gauge-view";
import { buildJourneyView, type JourneyView } from "./view/journey-view";
import {
  buildLastDepositView,
  type LastDepositView,
} from "./view/last-deposit-view";
import { buildPackageView, type PackageView } from "./view/package-view";
import { buildPaymentsView, type PaymentsView } from "./view/payments-view";
import { buildPlanView, type PlanView } from "./view/plan-view";

export interface DashboardChip {
  icon: "moon" | "calendar" | "status";
  label: string;
  tone?: SavingStatusTone;
}

/**
 * Data siap tampil untuk Ringkasan & Jadwal. Tiap kartu punya builder sendiri
 * di ./view; file ini hanya menyusunnya.
 */
export interface DashboardView {
  firstName: string;
  subtitle: string;
  cta: DashboardCta;
  chips: DashboardChip[];
  package: PackageView;
  plan: PlanView;
  gauge: GaugeView;
  payments: PaymentsView;
  lastDeposit: LastDepositView | null;
  journey: JourneyView;
}

export function getFirstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "Sahabat";
}

function buildSubtitle(saving: Saving): string {
  switch (saving.status) {
    case "active":
      return saving.nextInstallment
        ? `Setoran berikutnya ${formatYearMonth(saving.nextInstallment.month)} sebesar ${formatRupiah(saving.nextInstallment.amount)}.`
        : "Tabungan Anda berjalan sesuai rencana.";
    case "overdue":
      return "Setoran fleksibel: tambahkan kapan saja sesuai kemampuanmu sebelum batas pelunasan.";
    case "completed":
      return "Alhamdulillah, tabungan Anda sudah lunas. Pantau persiapan domba di sini.";
    case "cancelled":
      return "Tabungan ini dibatalkan. Hubungi CS QURMA bila ada pertanyaan.";
  }
}

export function buildDashboardView(
  saving: Saving,
  ledger: SavingLedger | null,
  member: DashboardMember,
  packages: readonly QurbanPackage[],
  /** Status persiapan dari admin (lihat getExecutionNote) */
  executionNote: string | null = null,
  /** Pengajuan pembayaran (pending/klarifikasi/terverifikasi) */
  submissions: readonly PaymentSubmission[] = [],
): DashboardView {
  const status = getSavingStatus(saving.status);
  const payments = buildPaymentsView(submissions);

  return {
    firstName: getFirstName(member.name),
    subtitle: buildSubtitle(saving),
    cta: buildSavingCta(saving, member),
    chips: [
      { icon: "moon", label: `Qurban ${SAVINGS_PROGRAM.hijriLabel}` },
      {
        icon: "calendar",
        label: `${formatYearMonthShort(saving.startMonth)} – ${formatYearMonthShort(saving.endMonth)}`,
      },
      { icon: "status", label: status.label, tone: status.tone },
    ],
    package: buildPackageView(
      saving,
      packages,
      ledger?.deposits ?? [],
      member.participantCode ?? null,
      member.name,
    ),
    plan: buildPlanView(saving, ledger),
    gauge: buildGaugeView(saving, payments.pendingAmount),
    payments,
    lastDeposit: buildLastDepositView(ledger),
    journey: buildJourneyView(saving, executionNote),
  };
}
