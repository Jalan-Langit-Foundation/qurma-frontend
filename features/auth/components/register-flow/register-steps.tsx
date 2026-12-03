import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { REGISTER_STEPS, type RegisterStepId } from "../../lib/register-flow";

/** Indikator 3 langkah, tepat di bawah tab Masuk/Daftar. */
export function RegisterSteps({ current }: { current: RegisterStepId }) {
  const currentIndex = REGISTER_STEPS.findIndex((step) => step.id === current);

  return (
    <ol aria-label="Langkah pendaftaran" className="grid grid-cols-3 gap-2">
      {REGISTER_STEPS.map((step, index) => {
        const done = index < currentIndex;
        const active = index === currentIndex;
        return (
          <li
            key={step.id}
            aria-current={active ? "step" : undefined}
            className="flex min-w-0 flex-col gap-2"
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-1 rounded-full transition-colors",
                done || active ? "bg-brand" : "bg-surface",
              )}
            />
            <span className="flex min-w-0 items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-heading text-[11px] font-bold",
                  done && "bg-brand text-white",
                  active && "bg-brand-soft text-brand-strong ring-1 ring-brand",
                  !done && !active && "bg-surface text-muted",
                )}
              >
                {done ? (
                  <Check className="h-3 w-3" strokeWidth={3} />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={cn(
                  "truncate font-heading text-xs sm:text-[13px]",
                  active ? "font-semibold text-ink" : "font-medium text-muted",
                )}
              >
                <span className="sr-only">
                  Langkah {index + 1}
                  {done ? " (selesai)" : ""}:{" "}
                </span>
                <span className="sm:hidden">{step.shortLabel}</span>
                <span className="hidden sm:inline">{step.label}</span>
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
