import { AlertCircle, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StatusTimelineStep } from "../lib/account-status";

/** Lima status aktivasi sebagai garis waktu vertikal. */
export function StatusTimeline({ steps }: { steps: StatusTimelineStep[] }) {
  return (
    <ol aria-label="Status aktivasi akun" className="space-y-0">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <li
            key={step.status}
            aria-current={
              step.state === "current" || step.state === "attention"
                ? "step"
                : undefined
            }
            className="relative flex gap-3 pb-5 last:pb-0"
          >
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-8 bottom-0 left-[15px] w-0.5",
                  step.state === "done" ? "bg-brand" : "bg-surface",
                )}
              />
            )}
            <span
              aria-hidden="true"
              className={cn(
                "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-heading text-xs font-bold",
                step.state === "done" && "bg-brand text-white",
                step.state === "current" &&
                  "bg-brand-soft text-brand-strong ring-2 ring-brand",
                step.state === "attention" &&
                  "bg-amber-100 text-amber-700 ring-2 ring-amber-400",
                step.state === "upcoming" && "bg-surface text-muted",
              )}
            >
              {step.state === "done" ? (
                <Check className="h-4 w-4" strokeWidth={3} />
              ) : step.state === "attention" ? (
                <AlertCircle className="h-4 w-4" />
              ) : (
                index + 1
              )}
            </span>
            <span className="min-w-0 pt-1">
              <span
                className={cn(
                  "block font-heading text-sm",
                  step.state === "upcoming"
                    ? "font-medium text-muted"
                    : "font-semibold text-ink",
                )}
              >
                {step.label}
                <span className="sr-only">
                  {step.state === "done"
                    ? " (selesai)"
                    : step.state === "upcoming"
                      ? " (belum)"
                      : " (saat ini)"}
                </span>
              </span>
              <span className="mt-0.5 block font-body text-xs leading-relaxed text-muted">
                {step.description}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
