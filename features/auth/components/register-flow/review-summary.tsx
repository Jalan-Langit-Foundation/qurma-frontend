import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import { DetailList, type DetailItem } from "@/components/ui/detail-list";
import { formatTanggal } from "@/lib/format";
import { formatConsentTime } from "../../lib/register-review";
import type { RegisterConsent } from "../../lib/schemas";

export function SummaryList({ items }: { items: readonly DetailItem[] }) {
  return (
    <DetailList
      items={items}
      className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-canvas px-4 font-body text-sm"
      rowClassName="items-start py-2.5"
    />
  );
}

const CONSENT_ITEMS = [
  "Syarat & Ketentuan Tabungan QURMA",
  "Pengalihan saldo belum lunas menjadi Sedekah Daging Qurban",
] as const;

export function ConsentStatus({ consent }: { consent: RegisterConsent }) {
  return (
    <ul className="space-y-2 font-body text-sm">
      {CONSENT_ITEMS.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <span className="text-ink">
            {item}
            <span className="block text-xs text-muted">
              Disetujui {formatConsentTime(consent.acceptedAt)} WIB · S&amp;K
              versi {formatTanggal(consent.termsVersion)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
