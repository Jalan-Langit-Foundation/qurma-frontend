import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonClassName } from "@/components/ui/button-styles";
import type { DashboardCta } from "../lib/dashboard-cta";

export function DepositCtaCard({ cta }: { cta: DashboardCta }) {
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
          Siap melanjutkan tabungan qurbanmu?
        </h2>
        <p className="max-w-xl text-sm leading-relaxed text-body">
          Tambahkan setoran sesuai kemampuanmu. Setiap setoran akan tercatat
          setelah diverifikasi Finance.
        </p>
      </div>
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
    </section>
  );
}
