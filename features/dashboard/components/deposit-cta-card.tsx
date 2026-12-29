import Link from "next/link";
import { Clock3, Plus } from "lucide-react";
import { buttonClassName } from "@/components/ui/button-styles";
import { formatRupiah } from "@/lib/format";
import type { DashboardCta } from "../lib/dashboard-cta";
import { PAYMENT_HISTORY } from "../lib/history-copy";

interface PendingTopup {
  code: string;
  amount: number;
}

export function DepositCtaCard({
  cta,
  pendingTopup = null,
}: {
  cta: DashboardCta;
  pendingTopup?: PendingTopup | null;
}) {
  const headingId = "tambah-setoran-judul";
  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-[28px] border border-brand-line bg-brand-mist p-5 sm:p-6 md:flex-row md:items-center md:justify-between md:gap-8"
    >
      <div className="space-y-1.5">
        <h2
          id={headingId}
          className="font-heading text-lg font-semibold text-ink sm:text-xl"
        >
          {pendingTopup
            ? "Setoran Anda sedang diverifikasi"
            : "Siap melanjutkan tabungan qurbanmu?"}
        </h2>
        <p className="max-w-xl text-sm leading-relaxed text-body">
          {pendingTopup ? (
            <>
              Pengajuan{" "}
              <span className="font-semibold wrap-anywhere text-ink">
                {pendingTopup.code}
              </span>{" "}
              sebesar {formatRupiah(pendingTopup.amount)} sedang diperiksa
              Finance. Setoran berikutnya bisa diajukan setelah pengajuan ini
              selesai diverifikasi.
            </>
          ) : (
            "Tambahkan setoran sesuai kemampuanmu. Setiap setoran akan tercatat setelah diverifikasi Finance."
          )}
        </p>
      </div>
      {pendingTopup ? (
        <Link
          href={PAYMENT_HISTORY.href}
          className={buttonClassName({
            variant: "outline",
            size: "lg",
            className: "w-full shrink-0 md:w-auto md:min-w-56",
          })}
        >
          <Clock3 className="h-5 w-5" aria-hidden="true" />
          Lihat Status Pengajuan
        </Link>
      ) : (
        <Link
          href={cta.href}
          className={buttonClassName({
            size: "lg",
            className: "w-full shrink-0 md:w-auto md:min-w-56",
          })}
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          {cta.label}
        </Link>
      )}
    </section>
  );
}
