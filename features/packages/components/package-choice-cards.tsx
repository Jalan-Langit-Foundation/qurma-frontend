"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { formatWeightRange } from "../lib/package-features";
import { PACKAGE_PHOTOS } from "../lib/photos";
import type { PackageId, QurbanPackage } from "../lib/types";

interface PackageChoiceCardsProps {
  packages: readonly QurbanPackage[];
  selectedId: PackageId;
  onSelect: (id: PackageId) => void;
  labelledBy: string;
  disabled?: boolean;
}

export function PackageChoiceCards({
  packages,
  selectedId,
  onSelect,
  labelledBy,
  disabled,
}: PackageChoiceCardsProps) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      {packages.map((pkg) => {
        const active = pkg.id === selectedId;
        const photo = PACKAGE_PHOTOS[pkg.id];
        return (
          <label
            key={pkg.id}
            className={cn(
              "group relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-2xl border bg-white p-2.5 transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand sm:flex-col sm:items-stretch sm:gap-0 sm:p-0",
              active
                ? "border-brand shadow-brand-sm ring-1 ring-brand"
                : "border-slate-200 hover:border-brand/60",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <input
              type="radio"
              name="package"
              value={pkg.id}
              checked={active}
              onChange={() => onSelect(pkg.id)}
              disabled={disabled}
              className="sr-only"
            />
            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface sm:h-auto sm:w-full sm:rounded-none sm:aspect-[4/3]">
              <Image
                src={photo.src}
                alt=""
                fill
                sizes="(min-width: 640px) 180px, 64px"
                quality={60}
                className={cn(
                  "object-cover transition-transform duration-300",
                  !disabled && "group-hover:scale-105",
                )}
              />
            </span>

            <span className="flex min-w-0 flex-1 flex-col sm:p-3">
              <span className="flex items-center gap-1.5">
                <span className="truncate font-heading text-sm font-semibold text-ink">
                  {pkg.name}
                </span>
                {pkg.recommended && (
                  <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 font-heading text-[10px] font-bold tracking-wide text-brand-strong uppercase">
                    Favorit
                  </span>
                )}
              </span>
              <span className="font-body text-xs text-muted">
                Target bobot {formatWeightRange(pkg)}
              </span>
              <span className="mt-1 font-heading text-base font-bold text-ink tabular-nums">
                {formatRupiah(pkg.target)}
              </span>
            </span>

            <span
              aria-hidden="true"
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors sm:absolute sm:top-2 sm:right-2",
                active
                  ? "border-brand bg-brand text-white"
                  : "border-slate-300 bg-white/90 text-transparent",
              )}
            >
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
          </label>
        );
      })}
    </div>
  );
}
