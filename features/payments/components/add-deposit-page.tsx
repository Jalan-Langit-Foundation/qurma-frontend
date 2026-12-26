import "server-only";
import { redirect } from "next/navigation";
import { Clock3, Info } from "lucide-react";
import { MemberContainer, PageHeader } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { ROUTES } from "@/config/navigation";
import { getCurrentSaving } from "@/features/savings/server";
import { isSavingInProgress } from "@/features/savings";
import { formatRupiah } from "@/lib/format";
import { submitDepositAction } from "../actions";
import { getPaymentSubmissions } from "../api/payment.api";
import {
  findPendingTopup,
  findTopupToFix,
  summarizePendingSubmissions,
} from "../lib/submission-status";
import { DepositProofForm } from "./deposit-proof-form";
import { QrisDetails } from "./qris-details";

export async function AddDepositPage() {
  const saving = await getCurrentSaving();
  if (!saving || !isSavingInProgress(saving.status)) {
    redirect(ROUTES.dashboard);
  }

  const submissions = await getPaymentSubmissions(saving.id);
  const pending = summarizePendingSubmissions(submissions);
  const pendingTopup = findPendingTopup(submissions);
  const toFix = pendingTopup ? null : findTopupToFix(submissions);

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

        {pendingTopup ? (
          // Backend hanya menerima satu Tambah Setoran pending per tabungan
          <section
            aria-labelledby="setoran-diverifikasi"
            className="flex flex-col items-center gap-4 rounded-3xl bg-white p-6 text-center shadow-card sm:p-8"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-mist text-brand-strong">
              <Clock3 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="space-y-2">
              <h2
                id="setoran-diverifikasi"
                className="font-heading text-lg font-semibold text-ink"
              >
                Setoran sebelumnya masih diverifikasi
              </h2>
              <p className="mx-auto max-w-md font-body text-sm leading-relaxed text-body">
                Pengajuan{" "}
                <span className="font-semibold wrap-anywhere text-ink">
                  {pendingTopup.code}
                </span>{" "}
                sebesar {formatRupiah(pendingTopup.amount)} sedang diperiksa
                Finance. Setoran berikutnya bisa diajukan setelah pengajuan ini
                selesai diverifikasi.
              </p>
            </div>
            <Button href={ROUTES.dashboard} variant="outline" size="lg">
              Kembali ke Ringkasan
            </Button>
          </section>
        ) : (
          <div className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-card sm:p-8">
            {toFix?.mode === "update" && (
              <FormAlert
                variant="warning"
                title={`Memperbarui pengajuan ${toFix.submission.code}`}
                message={`Catatan Finance: ${toFix.submission.note ?? "ada data atau bukti yang perlu diperiksa kembali."} Kiriman ini menggantikan pengajuan tersebut, ID Transaksi tetap sama.`}
              />
            )}
            {toFix?.mode === "resend" && (
              <FormAlert
                variant="warning"
                title="Setoran sebelumnya tidak diterima"
                message={`Alasan: ${toFix.submission.note ?? "pembayaran tidak dapat dicatat."} Kirim ulang bukti yang benar di bawah ini.`}
              />
            )}
            <DepositProofForm
              remaining={saving.remainingAmount}
              qrisPanel={<QrisDetails />}
              action={submitDepositAction}
              amountLabel="Nominal Setoran"
              successUrlPrefix={`${ROUTES.dashboard}?setoran=`}
            />
          </div>
        )}
      </div>
    </MemberContainer>
  );
}
