import "server-only";
import { ArrowRight, MessageCircle, Upload } from "lucide-react";
import { WhatsappLink } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { buttonClassName } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import {
  CS_CONTACT,
  toMemberMessageDetails,
  WHATSAPP_MESSAGES,
} from "@/config/contact";
import { ROUTES } from "@/config/navigation";
import { PAYMENT_CHANNELS } from "@/config/payment";
import { AuthCard } from "@/features/auth";
import { getCurrentUser } from "@/features/auth/server";
import { getCurrentSaving } from "@/features/savings/server";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { getRegistrationStatus } from "../api/registration.api";
import {
  ACCOUNT_STATUS_INFO,
  buildStatusTimeline,
  canSubmitInitialDeposit,
} from "../lib/account-status";
import { RegistrationSummary } from "./registration-summary";
import { StatusTimeline } from "./status-timeline";

const SUBMISSION_STATUS_LABELS = {
  pending: "Menunggu verifikasi",
  needs_clarification: "Perlu klarifikasi",
  verified: "Terverifikasi",
} as const;

/** Halaman Menunggu Verifikasi / status aktivasi akun. */
export async function RegistrationStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ terkirim?: string | string[] }>;
}) {
  const [{ terkirim }, user, saving, registration] = await Promise.all([
    searchParams,
    getCurrentUser(),
    getCurrentSaving(),
    getRegistrationStatus(),
  ]);

  const status = registration.accountStatus;
  const info = ACCOUNT_STATUS_INFO[status];
  const submission = registration.latestSubmission;
  const participantCode = registration.participantCode ?? user.participantCode;
  const justSubmitted =
    typeof terkirim === "string" && submission?.code === terkirim;

  const whatsappMessage = submission
    ? WHATSAPP_MESSAGES.initialDepositConfirmation({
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
    <AuthCard
      mode="register"
      next={null}
      size="md"
      showTabs={false}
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

      {status === "needs_clarification" && (
        <FormAlert
          variant="warning"
          title="Pengajuan perlu diperiksa kembali"
          message={
            registration.note ??
            `Silakan hubungi ${CS_CONTACT.salutation} atau perbaiki pengajuan Anda.`
          }
        />
      )}

      <RegistrationSummary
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
                {SUBMISSION_STATUS_LABELS[submission.status]}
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
              {status === "unpaid"
                ? "Kirim Setoran Awal"
                : status === "needs_clarification"
                  ? "Perbaiki Pengajuan"
                  : "Ganti Bukti / Perbarui Pengajuan"}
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
      </div>
    </AuthCard>
  );
}
