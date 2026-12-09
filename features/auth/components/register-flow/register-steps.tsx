import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { REGISTER_STEPS, type RegisterStepId } from "../../lib/register-flow";

interface RegisterStepsProps {
  current: RegisterStepId;

  links?: Partial<Record<RegisterStepId, string>>;
}

export function RegisterSteps({ current, links = {} }: RegisterStepsProps) {
  const currentIndex = REGISTER_STEPS.findIndex((step) => step.id === current);
  const active = REGISTER_STEPS[currentIndex];
  const next = REGISTER_STEPS[currentIndex + 1];

  return (
    <nav aria-label="Langkah pendaftaran" className="space-y-2.5">
      <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
        {REGISTER_STEPS.map((step, index) => (
          <span
            key={step.id}
            className={cn(
              "h-1 rounded-full transition-colors",
              index <= currentIndex ? "bg-brand" : "bg-surface",
            )}
          />
        ))}
      </div>

      {/* HP: satu baris yang selalu terbaca utuh */}
      <p className="flex items-baseline justify-between gap-3 font-body text-xs sm:hidden">
        <span className="min-w-0">
          <span className="text-muted">
            Langkah {currentIndex + 1} dari {REGISTER_STEPS.length} ·{" "}
          </span>
          <span className="font-heading font-semibold text-ink">
            {active?.shortLabel}
          </span>
        </span>
        {next && (
          <span className="shrink-0 text-muted">
            Berikutnya: {next.shortLabel}
          </span>
        )}
      </p>

      <ol className="hidden grid-cols-4 gap-1.5 sm:grid">
        {REGISTER_STEPS.map((step, index) => {
          const done = index < currentIndex;
          const isActive = index === currentIndex;
          const href = done ? links[step.id] : undefined;
          const content = (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-heading text-[11px] font-bold",
                  done && "bg-brand text-white",
                  isActive &&
                    "bg-brand-soft text-brand-strong ring-1 ring-brand",
                  !done && !isActive && "bg-surface text-muted",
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
                  "font-heading text-[13px] whitespace-nowrap",
                  isActive
                    ? "font-semibold text-ink"
                    : "font-medium text-muted",
                  href && "group-hover:text-brand-strong group-hover:underline",
                )}
              >
                <span className="sr-only">
                  Langkah {index + 1}
                  {done ? " (selesai)" : ""}:{" "}
                </span>
                {step.shortLabel}
              </span>
            </>
          );
          return (
            <li
              key={step.id}
              aria-current={isActive ? "step" : undefined}
              className="flex min-w-0 items-center"
            >
              {href ? (
                <Link
                  href={href}
                  className="group flex items-center gap-1.5 rounded-md leading-none underline-offset-4 focus-ring"
                >
                  {content}
                </Link>
              ) : (
                <span className="flex items-center gap-1.5 leading-none">
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
