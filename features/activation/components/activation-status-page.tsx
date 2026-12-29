import "server-only";
import { ArrowRight, MessageCircle, Upload } from "lucide-react";
import { WhatsappLink } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { buttonClassName } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import { CS_CONTACT } from "@/config/contact";
import { toMemberMessageDetails } from "@/lib/whatsapp/member-details";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { ROUTES } from "@/config/navigation";
import { PAYMENT_CHANNELS } from "@/config/payment";
import { AuthFrame, SwitchAccountButton } from "@/features/auth";
import { SUBMISSION_STATUS_INFO } from "@/features/payments";
import { getCurrentUser } from "@/features/auth/server";
import { getCurrentSaving } from "@/features/savings/server";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { getActivationStatus } from "../api/activation.api";
import {
  ACCOUNT_STATUS_INFO,
  buildStatusTimeline,
  canSubmitInitialDeposit,
} from "../lib/account-status";
import { ActivationSummary } from "./activation-summary";
import { StatusTimeline } from "./status-timeline";

/** Halaman Menunggu Verifikasi / status aktivasi akun. */
export async function ActivationStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ terkirim?: string | string[] }>;
}) {
  const [{ terkirim }, user, saving, activation] = await Promise.all([
    searchParams,
    getCurrentUser(),
    getCurrentSaving(),
    getActivationStatus(),
  ]);

  const status = activation.accountStatus;
  const info = ACCOUNT_STATUS_INFO[status];
  const submission = activation.latestSubmission;
  const participantCode = activation.participantCode ?? user.participantCode;
  const justSubmitted =
    typeof terkirim === "string" && submission?.code === terkirim;

  const whatsappMessage = submission
    ? WHATSAPP_MESSAGES.depositSubmissionConfirmation({
        kind: "initial",
        name: user.name,
        participantCode,
        submissionCode: submission.code,
        packageName: saving?.packageName ?? null,
        mudhohiName: saving?.mudhohiName ?? null,
        methodLabel: PAYMENT_CHANNELS[submission.method].label,
        amount: formatRupiah(submission.amount),
      })
    : WHATSAPP_MESSAGES.memberQuestion(
        toMemberMessageDetails({ ...user, participantCode }, saving),
      );

  return (
    <AuthFrame
      size="md"
      title={status === "active" ? "Akun Anda sudah aktif" : info.label}
      description={info.description}
    >
      {justSubmitted && (
        <FormAlert
          variant="success"
          title="Pengajuan setoran awal tersimpan"
          message={`ID Transaksi ${submission.code}. Bila WhatsApp tidak terbuka otomatis, tekan tombol WhatsApp di bawah.`}
        />
      )}

      {status === "unpaid" && submission?.status === "rejected" && (
        <FormAlert
          variant="warning"
          title="Setoran awal belum dapat diterima"
          message={
            submission.note ??
            `Silakan kirim ulang bukti setoran awal atau hubungi ${CS_CONTACT.salutation}.`
          }
        />
      )}

      {status === "needs_clarification" && (
        <FormAlert
          variant="warning"
          title="Pengajuan perlu diperiksa kembali"
          message={
            activation.note ??
            `Silakan hubungi ${CS_CONTACT.salutation} atau perbaiki pengajuan Anda.`
          }
        />
      )}

      <ActivationSummary
        participantCode={participantCode}
        name={user.name}
        packageName={saving?.packageName ?? null}
        mudhohiName={saving?.mudhohiName ?? null}
        targetAmount={saving?.targetAmount ?? null}
      />

      <StatusTimeline steps={buildStatusTimeline(status)} />

      {submission && (
        <section
          aria-label="Pengajuan setoran awal terakhir"
          className="rounded-2xl border border-line p-4 sm:p-5"
        >
          <h2 className="font-heading text-sm font-semibold text-ink">
            Pengajuan setoran awal
          </h2>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 font-body text-sm">
            <div className="col-span-2">
              <dt className="text-xs text-muted">ID Transaksi</dt>
              <dd className="font-heading font-bold tracking-wide text-ink tabular-nums">
                {submission.code}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Metode</dt>
              <dd className="font-semibold text-ink">
                {PAYMENT_CHANNELS[submission.method].label}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Nominal</dt>
              <dd className="font-semibold text-ink tabular-nums">
                {formatRupiah(submission.amount)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Diajukan</dt>
              <dd className="font-semibold text-ink">
                {formatTanggal(submission.submittedAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Status</dt>
              <dd className="font-semibold text-ink">
                {SUBMISSION_STATUS_INFO[submission.status].label}
              </dd>
            </div>
          </dl>
        </section>
      )}

      <div className="flex flex-col gap-3">
        {status === "active" ? (
          <Button
            href={ROUTES.dashboard}
            variant="primary"
            size="lg"
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            className="w-full"
          >
            Buka Dashboard
          </Button>
        ) : (
          canSubmitInitialDeposit(status) && (
            <Button
              href={ROUTES.initialDeposit}
              variant={
                status === "pending_verification" ? "outline" : "primary"
              }
              size="lg"
              leftIcon={<Upload className="h-4 w-4" aria-hidden="true" />}
              className="w-full"
            >
              {status === "pending_verification"
                ? "Ganti Bukti / Perbarui Pengajuan"
                : status === "needs_clarification"
                  ? "Perbaiki Pengajuan"
                  : submission?.status === "rejected"
                    ? "Kirim Ulang Setoran Awal"
                    : "Kirim Setoran Awal"}
            </Button>
          )
        )}

        {status !== "active" && (
          <WhatsappLink
            message={whatsappMessage}
            className={buttonClassName({
              variant: status === "unpaid" ? "outline" : "primary",
              size: "lg",
              className: "w-full",
            })}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {submission
              ? `Buka WhatsApp ${CS_CONTACT.salutation} & Konfirmasi`
              : `Hubungi ${CS_CONTACT.salutation}`}
          </WhatsappLink>
        )}

        <p className="text-center font-body text-xs leading-relaxed text-muted">
          CS memeriksa kelengkapan pengajuan; Finance memverifikasi dana masuk.
          Akun tidak aktif otomatis hanya karena bukti diunggah atau WhatsApp
          terkirim.
        </p>

        {status !== "active" && <SwitchAccountButton email={user.email} />}
      </div>
    </AuthFrame>
  );
}
