import { formatRupiah } from "@/lib/format";

interface ActivationSummaryProps {
  participantCode: string | null;
  name: string;
  packageName: string | null;
  mudhohiName: string | null;
  targetAmount: number | null;
}

/** Rekap pendaftaran singkat, dengan ID Peserta di paling atas. */
export function ActivationSummary({
  participantCode,
  name,
  packageName,
  mudhohiName,
  targetAmount,
}: ActivationSummaryProps) {
  const rows = [
    { label: "Nama pendaftar", value: name },
    { label: "Paket", value: packageName },
    { label: "Nama mudhohi", value: mudhohiName },
    {
      label: "Harga paket",
      value: targetAmount === null ? null : formatRupiah(targetAmount),
    },
  ].filter((row): row is { label: string; value: string } =>
    Boolean(row.value),
  );

  return (
    <section
      aria-label="Rekap pendaftaran"
      className="overflow-hidden rounded-2xl border border-brand-line"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 bg-brand-mist px-4 py-3 sm:px-5">
        <span className="font-heading text-xs font-semibold tracking-wider text-brand-strong uppercase">
          ID Peserta
        </span>
        <span className="font-heading text-base font-bold tracking-wide text-ink tabular-nums">
          {participantCode ?? "Diterbitkan setelah pengajuan"}
        </span>
      </div>
      <dl className="divide-y divide-slate-100 px-4 font-body text-sm sm:px-5">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 py-2.5">
            <dt className="shrink-0 text-muted">{row.label}</dt>
            <dd className="min-w-0 text-right font-heading font-semibold wrap-anywhere text-ink">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
