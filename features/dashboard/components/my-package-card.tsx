import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/config/navigation";
import { ChevronDown } from "lucide-react";
import { BentoCard } from "@/components/ui/bento-card";
import { buttonClassName } from "@/components/ui/button-styles";
import { DetailRow } from "@/components/ui/detail-list";
import { PACKAGE_PHOTOS } from "@/features/packages";
import { MudhohiEditor } from "@/features/savings";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DashboardView } from "../lib/dashboard-view";

function Row({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <DetailRow
      label={label}
      className="items-center gap-3 py-3.5"
      labelClassName="text-sm"
      valueClassName={strong ? "text-base" : "text-sm font-medium"}
    >
      {value}
    </DetailRow>
  );
}

export function MyPackageCard({
  data,
  className,
  showPackagesLink = true,
  showPhoto = false,
}: {
  data: DashboardView["package"];
  className?: string;
  showPackagesLink?: boolean;
  showPhoto?: boolean;
}) {
  const photo =
    showPhoto && data.packageId ? PACKAGE_PHOTOS[data.packageId] : null;

  return (
    <BentoCard title="Paket Saya" className={className}>
      <div className="relative mb-5 pt-3">
        <div
          aria-hidden="true"
          className="absolute inset-x-4 top-0 h-full rounded-3xl bg-brand-sky"
        />
        <div
          className={cn(
            "relative flex min-h-44 flex-col justify-between overflow-hidden rounded-3xl bg-brand p-5 text-white",
            photo && "min-h-56",
          )}
        >
          {photo && (
            <>
              <Image
                src={photo.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 420px, 100vw"
                quality={70}
                className="object-cover object-right"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-brand via-brand/85 to-brand/10"
              />
              <span className="absolute right-4 bottom-3 text-[10px] font-medium text-white/80">
                Foto contoh
              </span>
            </>
          )}
          <div className="relative flex items-start justify-between gap-2">
            <span className="font-heading text-lg font-bold tracking-wide">
              QURMA
            </span>
            <span
              className={cn(
                "rounded-full bg-white/20 px-3 py-1 font-heading text-[11px] font-semibold tracking-wider uppercase",
                photo && "bg-night/35 backdrop-blur-sm",
              )}
            >
              {data.name}
            </span>
          </div>
          <div className="relative space-y-1">
            {data.weightLabel && (
              <p className="font-heading text-xl font-semibold">
                {data.weightLabel}
              </p>
            )}
            {data.mudhohiName && (
              <p className="truncate text-sm font-medium text-white/90">
                a.n. {data.mudhohiName}
              </p>
            )}
            <p className="text-xs text-white/80">
              {data.participantCode
                ? `ID Peserta ${data.participantCode}`
                : `ID Tabungan ${data.idLabel}`}
            </p>
          </div>
        </div>
      </div>

      <dl className="divide-y divide-slate-100">
        {data.mudhohiName && (
          <MudhohiEditor
            savingId={data.savingId}
            qurbanFor={data.qurbanFor}
            mudhohiName={data.mudhohiName}
            registrantName={data.registrantName}
            confirmed={data.mudhohiConfirmed}
            editable={data.mudhohiEditable}
          />
        )}
        <Row label="Target paket" value={formatRupiah(data.target)} />
        {data.deposits === null ? (
          <Row label="Terkumpul" value={formatRupiah(data.collected)} />
        ) : (
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 focus-visible:rounded-lg focus-ring [&::-webkit-details-marker]:hidden">
              <span className="text-sm text-muted">Terkumpul</span>
              <span className="flex items-center gap-2 font-heading text-sm font-medium text-ink">
                {formatRupiah(data.collected)}
                <ChevronDown
                  className="h-4 w-4 text-muted transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
                <span className="sr-only">(lihat rincian setoran)</span>
              </span>
            </summary>
            {data.deposits.length > 0 ? (
              <ul className="mb-3 space-y-2 rounded-2xl bg-surface p-3">
                {data.deposits.map((deposit) => (
                  <li
                    key={deposit.id}
                    className="flex justify-between gap-3 text-xs"
                  >
                    <span className="min-w-0">
                      <span className="block text-body">
                        {deposit.dateLabel}
                      </span>
                      {deposit.code && (
                        <span className="block font-medium text-muted tabular-nums">
                          {deposit.code}
                        </span>
                      )}
                    </span>
                    <span className="font-semibold text-ink">
                      {formatRupiah(deposit.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-3 rounded-2xl bg-surface p-3 text-xs text-body">
                Belum ada setoran tercatat.
              </p>
            )}
          </details>
        )}
        <Row
          label="Sisa sampai lunas"
          value={formatRupiah(data.remaining)}
          strong
        />
      </dl>

      {showPackagesLink && (
        <Link
          href={ROUTES.savingPackages}
          className={buttonClassName({
            variant: "subtle",
            size: "pill",
            className: "mt-auto",
          })}
        >
          Lihat paket lain
        </Link>
      )}
    </BentoCard>
  );
}
