import * as React from "react";
import { SAVINGS_PROGRAM, type DepositPlan } from "@/features/savings";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const MIN_DEPOSIT = formatRupiah(SAVINGS_PROGRAM.minDepositAmount);

interface SavingPlanCardProps {
  counts: readonly number[];
  plannedCount: number | null;
  plan: DepositPlan | null;
  target: number;
  disabled?: boolean;
  onSelectCount: (count: number) => void;
}

/** "Rencana Tabunganmu": saran setoran 2–6 kali, bukan tagihan tetap. */
export function SavingPlanCard({
  counts,
  plannedCount,
  plan,
  target,
  disabled,
  onSelectCount,
}: SavingPlanCardProps) {
  return (
    <section
      aria-labelledby="rencana-tabungan"
      className="space-y-4 rounded-2xl border border-brand-line bg-brand-mist p-4 sm:p-5"
    >
      <div>
        <h2
          id="rencana-tabungan"
          className="font-heading text-base font-semibold text-brand-ink"
        >
          Rencana Tabunganmu
        </h2>
        <p className="mt-1 font-body text-xs leading-relaxed text-brand-ink-soft sm:text-sm">
          Saran perencanaan, bukan tagihan tetap. Nominal dan waktu setoran
          tetap fleksibel, minimal {MIN_DEPOSIT} per setoran.
        </p>
      </div>

      <fieldset>
        <legend className="mb-2 font-body text-sm font-medium text-ink">
          Rencana jumlah setoran
        </legend>
        <div className="grid grid-cols-5 gap-2">
          {counts.map((count) => {
            const active = count === plannedCount;
            return (
              <label
                key={count}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border px-2 font-heading text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand",
                  active
                    ? "border-brand bg-brand text-white"
                    : "border-brand-line bg-white text-brand-ink hover:border-brand",
                )}
              >
                <input
                  type="radio"
                  name="deposit-count"
                  value={count}
                  checked={active}
                  onChange={() => onSelectCount(count)}
                  disabled={disabled}
                  className="sr-only"
                />
                {count}×
              </label>
            );
          })}
        </div>
      </fieldset>

      {plan && (
        <div className="rounded-xl bg-white p-4" aria-live="polite">
          <p className="font-body text-xs text-muted">Saran per setoran</p>
          <p className="mt-0.5 font-heading text-2xl font-bold text-ink">
            {formatRupiah(plan.depositAmount)}
          </p>
          <p className="mt-1 font-body text-xs text-body sm:text-sm">
            {plan.depositAmount === plan.lastAmount
              ? `${plan.depositCount} × ${formatRupiah(plan.depositAmount)}`
              : `${plan.depositCount - 1} × ${formatRupiah(plan.depositAmount)} + setoran terakhir ${formatRupiah(plan.lastAmount)}`}{" "}
            = {formatRupiah(target)}
          </p>
        </div>
      )}
    </section>
  );
}
