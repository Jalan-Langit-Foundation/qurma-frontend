"use client";

import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useReadProgress } from "../hooks/use-read-progress";
import type { TermsDocument } from "../lib/types";
import { TermsBody } from "./terms-body";

interface TermsReaderProps {
  terms: TermsDocument;

  onReadComplete?: () => void;
  className?: string;
}

export function TermsReader({
  terms,
  onReadComplete,
  className,
}: TermsReaderProps) {
  const { ref, percent, done } = useReadProgress<HTMLDivElement>();
  const labelId = React.useId();

  React.useEffect(() => {
    if (done) onReadComplete?.();
  }, [done, onReadComplete]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-line bg-white",
        className,
      )}
    >
      <div className="border-b border-line bg-canvas px-4 py-3 sm:px-5">
        <div className="flex items-center justify-between gap-3 font-body text-xs sm:text-sm">
          <span id={labelId} className="font-heading font-semibold text-ink">
            {done ? "S&K sudah dibaca" : "Progres membaca S&K"}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 font-heading font-semibold tabular-nums",
              done ? "text-emerald-700" : "text-brand-strong",
            )}
          >
            {done && <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            {percent}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-labelledby={labelId}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface"
        >
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-200 ease-out",
              done ? "bg-emerald-500" : "bg-brand",
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div
        ref={ref}
        role="region"
        aria-label={`${terms.title} (gulir untuk membaca)`}
        tabIndex={0}
        className="relative max-h-[55vh] overflow-y-auto overscroll-contain px-4 py-5 focus-ring sm:max-h-[440px] sm:px-6"
      >
        <TermsBody terms={terms} size="compact" />
      </div>
    </div>
  );
}
