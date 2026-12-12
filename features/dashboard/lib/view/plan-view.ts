import {
  formatYearMonth,
  formatYearMonthShort,
  type Saving,
  type SavingLedger,
} from "@/features/savings";
import { formatRupiah } from "@/lib/format";
import { ratio } from "./ratio";

export interface PlanBar {
  key: "paid" | "next" | "remaining";
  label: string;
  amount: number;
  height: number;
  badge?: string;
}

export interface PlanView {
  completed: boolean;
  headlineAmount: number;
  headlineCaption: string;
  note: string | null;
  bars: PlanBar[];
}

function isSavingPaidOff(saving: Saving): boolean {
  return saving.status === "completed" || saving.remainingAmount <= 0;
}

/** Kartu "Rencana Setoran": sudah disetor, bulan berikutnya, dan sisa. */
export function buildPlanView(
  saving: Saving,
  ledger: SavingLedger | null,
): PlanView {
  const next = saving.nextInstallment;
  const nextAmount = next?.amount ?? 0;
  const afterNext = Math.max(0, saving.remainingAmount - nextAmount);
  const monthsAfterNext = ledger
    ? ledger.installments.filter(
        (item) => item.status === "scheduled" && item.month !== next?.month,
      ).length
    : 0;

  const raw: Omit<PlanBar, "height">[] = [
    { key: "paid", label: "Sudah disetor", amount: saving.totalPaid },
  ];
  if (next) {
    raw.push({
      key: "next",
      label: formatYearMonthShort(next.month),
      amount: nextAmount,
      badge: "Berikutnya",
    });
  }
  raw.push({
    key: "remaining",
    label:
      next && monthsAfterNext > 0
        ? `Setelah ${formatYearMonthShort(next.month)} · ${monthsAfterNext} bulan`
        : "Sisa",
    amount: afterNext,
  });

  const tallest = Math.max(...raw.map((bar) => bar.amount), 1);
  const bars = raw.map((bar) => ({
    ...bar,
    height: ratio(bar.amount, tallest),
  }));

  if (isSavingPaidOff(saving)) {
    return {
      completed: true,
      headlineAmount: saving.totalPaid,
      headlineCaption: "terkumpul · tabungan sudah lunas",
      note: null,
      bars,
    };
  }

  const note =
    saving.lastInstallmentAmount > 0 &&
    saving.lastInstallmentAmount !== saving.monthlyAmount
      ? `Setoran terakhir ${formatRupiah(saving.lastInstallmentAmount)} (${formatYearMonth(saving.endMonth)})`
      : null;

  return {
    completed: false,
    headlineAmount: saving.monthlyAmount,
    headlineCaption: "setoran per bulan",
    note,
    bars,
  };
}
