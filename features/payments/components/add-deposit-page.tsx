import "server-only";
import { redirect } from "next/navigation";
import { Info } from "lucide-react";
import { MemberContainer, PageHeader } from "@/components/layout";
import { ROUTES } from "@/config/navigation";
import { getCurrentSaving } from "@/features/savings/server";
import { isSavingInProgress } from "@/features/savings";
import { formatRupiah } from "@/lib/format";
import { submitDepositAction } from "../actions";
import { getPaymentSubmissions } from "../api/payment.api";
import { summarizePendingSubmissions } from "../lib/submission-status";
import { DepositProofForm } from "./deposit-proof-form";
import { QrisDetails } from "./qris-details";

/** Halaman /tabungan/setor: Tambah Setoran dengan unggah bukti. */
export async function AddDepositPage() {
  const saving = await getCurrentSaving();
  if (!saving || !isSavingInProgress(saving.status)) {
    redirect(ROUTES.dashboard);
  }

  const submissions = await getPaymentSubmissions(saving.id);
  const pending = summarizePendingSubmissions(submissions);

  const summary = [
    { label: "Saldo terverifikasi", value: formatRupiah(saving.totalPaid) },
    { label: "Sisa harga paket", value: formatRupiah(saving.remainingAmount) },
  ];

  return (
    <MemberContainer>
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <PageHeader
          eyebrow="Tabungan"
          title="Tambah Setoran"
          description="Setor sesuai kemampuanmu. Nominal dan waktunya fleksibel, minimal Rp100.000 per setoran."
          backLink={{ href: ROUTES.dashboard, label: "Kembali ke Ringkasan" }}
        />

        <section
          aria-label="Ringkasan tabungan"
          className="rounded-2xl border border-brand-line bg-brand-mist p-4 sm:p-5"
        >
          <p className="font-heading text-sm font-semibold text-ink">
            {saving.packageName}
            {saving.mudhohiName && (
              <span className="font-normal text-body">
                {" "}
                · a.n. {saving.mudhohiName}
              </span>
            )}
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            {summary.map((item) => (
              <div key={item.label} className="rounded-xl bg-white px-3 py-2.5">
                <dt className="font-body text-xs text-muted">{item.label}</dt>
                <dd className="font-heading text-base font-bold text-ink tabular-nums sm:text-lg">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
          {pending.count > 0 && (
            <p className="mt-3 flex gap-2 font-body text-xs leading-relaxed text-body sm:text-sm">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-brand-strong"
                aria-hidden="true"
              />
              <span>
                {formatRupiah(pending.amount)} dari {pending.count} pengajuan
                masih menunggu verifikasi dan belum dihitung di saldo.
              </span>
            </p>
          )}
        </section>

        <div className="rounded-3xl bg-white p-5 shadow-card sm:p-8">
          <DepositProofForm
            remaining={saving.remainingAmount}
            qrisPanel={<QrisDetails />}
            action={submitDepositAction}
            amountLabel="Nominal Setoran"
            successUrlPrefix={`${ROUTES.dashboard}?setoran=`}
          />
        </div>
      </div>
    </MemberContainer>
  );
}
