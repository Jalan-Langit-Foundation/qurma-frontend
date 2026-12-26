import { PAYMENT_CHANNELS } from "@/config/payment";
import {
  findTopupToFix,
  summarizePendingSubmissions,
  type PaymentSubmission,
  type TopupFixMode,
} from "@/features/payments";
import { formatTanggal } from "@/lib/format";

export interface PaymentHistoryItem {
  code: string;
  kindLabel: string;
  dateLabel: string;
  methodLabel: string;
  amount: number;
  status: PaymentSubmission["status"];
  note: string | null;
  fix: TopupFixMode | null;
}

export interface PaymentsView {
  pendingAmount: number;
  pendingCount: number;
  items: PaymentHistoryItem[];
}

const PAYMENT_HISTORY_LIMIT = 5;

/** Riwayat pengajuan + total yang masih menunggu verifikasi. */
export function buildPaymentsView(
  submissions: readonly PaymentSubmission[],
): PaymentsView {
  const pending = summarizePendingSubmissions(submissions);
  const toFix = findTopupToFix(submissions);
  const items = [...submissions]
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, PAYMENT_HISTORY_LIMIT)
    .map((submission) => ({
      code: submission.code,
      kindLabel: submission.kind === "initial" ? "Setoran awal" : "Setoran",
      dateLabel: formatTanggal(submission.submittedAt),
      methodLabel: PAYMENT_CHANNELS[submission.method].label,
      amount: submission.amount,
      status: submission.status,
      note: submission.note,
      fix: toFix?.submission.code === submission.code ? toFix.mode : null,
    }));
  return { pendingAmount: pending.amount, pendingCount: pending.count, items };
}
