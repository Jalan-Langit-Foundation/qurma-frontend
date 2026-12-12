import {
  formatMonthShort,
  formatYearMonth,
  type InstallmentStatus,
  type SavingLedger,
} from "@/features/savings";
import { formatTanggal } from "@/lib/format";
import { ratio } from "./ratio";

export interface MonthBar {
  label: string;
  fullLabel: string;
  amount: number;
  paidAmount: number;
  fill: number;
  status: InstallmentStatus;
}

export interface LastDepositView {
  amount: number;
  dateLabel: string;
  paidCount: number;
  totalCount: number;
  months: MonthBar[];
}

/** Kartu "Setoran Terakhir" + batang per bulan; null bila belum ada setoran. */
export function buildLastDepositView(
  ledger: SavingLedger | null,
): LastDepositView | null {
  if (!ledger || ledger.deposits.length === 0) return null;

  const sorted = [...ledger.deposits].sort((a, b) =>
    a.paidAt.localeCompare(b.paidAt),
  );
  const last = sorted.at(-1)!;

  return {
    amount: last.amount,
    dateLabel: formatTanggal(last.paidAt),
    paidCount: ledger.installments.filter((item) => item.status === "paid")
      .length,
    totalCount: ledger.installments.length,
    months: ledger.installments.map((item) => ({
      label: formatMonthShort(item.month),
      fullLabel: formatYearMonth(item.month),
      amount: item.amount,
      paidAmount: item.paidAmount,
      fill: ratio(item.paidAmount, item.amount),
      status: item.status,
    })),
  };
}
