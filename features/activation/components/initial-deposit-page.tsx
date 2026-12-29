import "server-only";
import { redirect } from "next/navigation";
import { ROUTES } from "@/config/navigation";
import { AuthFrame, RegisterSteps, SwitchAccountButton } from "@/features/auth";
import { getCurrentUser } from "@/features/auth/server";
import { getCurrentSaving } from "@/features/savings/server";
import { NewSavingForm } from "@/features/savings";
import { getEnrollmentWindow } from "@/features/program/server";
import { FormAlert } from "@/components/ui/form-alert";
import { WhatsappLink } from "@/components/layout";
import { Clock3 } from "lucide-react";
import { CS_CONTACT } from "@/config/contact";
import { toMemberMessageDetails } from "@/lib/whatsapp/member-details";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { Button } from "@/components/ui/button";
import {
  canSubmitInitialDeposit,
  isAccountActive,
} from "../lib/account-status";
import { DepositProofForm, QrisDetails } from "@/features/payments";
import { submitInitialDepositAction } from "../actions";
import { getActivationStatus } from "../api/activation.api";
import { ActivationSummary } from "./activation-summary";

export async function InitialDepositPage() {
  const [user, saving, enrollment] = await Promise.all([
    getCurrentUser(),
    getCurrentSaving(),
    getEnrollmentWindow(),
  ]);

  if (isAccountActive(user.accountStatus)) redirect(ROUTES.dashboard);
  if (!canSubmitInitialDeposit(user.accountStatus)) {
    redirect(ROUTES.activationStatus);
  }

  const resubmit = user.accountStatus !== "unpaid";
  const replacing = user.accountStatus === "pending_verification";
  const pendingCode = replacing
    ? ((await getActivationStatus()).latestSubmission?.code ?? null)
    : null;
  const profileChangeMessage = WHATSAPP_MESSAGES.profileChange(
    toMemberMessageDetails(user, saving),
  );

  return (
    <AuthFrame
      size="md"

      header={<RegisterSteps current="setoran" />}
      title={resubmit ? "Perbarui setoran awal" : "Konfirmasi setoran awal"}
      description="Pilih metode pembayaran, isi nominal yang Anda bayarkan, lalu unggah buktinya. Akun aktif setelah setoran diverifikasi Finance."
    >
      <ActivationSummary
        participantCode={user.participantCode}
        name={user.name}
        packageName={saving?.packageName ?? null}
        mudhohiName={saving?.mudhohiName ?? null}
        targetAmount={saving?.targetAmount ?? null}
      />

      {replacing && (
        <FormAlert
          variant="info"
          title="Pengajuan sebelumnya akan diganti"
          message={
            pendingCode
              ? `Bukti dan nominal baru menggantikan pengajuan ${pendingCode}. ID Transaksi tetap sama.`
              : "Bukti dan nominal baru menggantikan pengajuan sebelumnya. ID Transaksi tetap sama."
          }
        />
      )}

      {saving ? (
        <DepositProofForm
          remaining={saving.remainingAmount}
          qrisPanel={<QrisDetails />}
          action={submitInitialDepositAction}
          amountLabel="Nominal Setoran Awal"
          successUrlPrefix={`${ROUTES.activationStatus}?terkirim=`}
        />
      ) : enrollment.state === "open" ? (
        // Akun jadi tapi tabungan gagal tersimpan (mis. koneksi putus di langkah 3):
        // peserta memilih paket lagi sendiri, lalu kembali ke langkah ini
        <div className="space-y-4">
          <FormAlert
            variant="warning"
            title="Pilihan paket belum tersimpan"
            message="Akun Anda sudah dibuat, tetapi paket qurban belum tercatat. Pilih paket lagi di bawah ini, lalu lanjutkan ke setoran awal."
          />
          <NewSavingForm registrantName={user.name} />
        </div>
      ) : (
        <FormAlert
          variant="info"
          title="Tabungan belum tercatat"
          message="Akun Anda sudah dibuat, tetapi pilihan paket belum tersimpan dan pendaftaran online sedang ditutup. Hubungi CS QURMA agar tabungan Anda dicatat."
        >
          <WhatsappLink
            message={WHATSAPP_MESSAGES.memberQuestion(
              toMemberMessageDetails(user),
            )}
            className="mt-3 inline-flex min-h-11 items-center rounded-full bg-whatsapp px-4 font-heading text-sm font-semibold text-white hover:bg-whatsapp-hover focus-ring"
          >
            Hubungi CS QURMA
          </WhatsappLink>
        </FormAlert>
      )}

      <div className="space-y-3 border-t border-line pt-5">
        <Button
          href={ROUTES.activationStatus}
          variant="ghost"
          size="md"
          leftIcon={<Clock3 className="h-4 w-4" aria-hidden="true" />}
          className="w-full"
        >
          {replacing
            ? "Batal, Kembali ke Status"
            : "Bayar Nanti, Simpan Pendaftaran"}
        </Button>
        <p className="text-center font-body text-xs leading-relaxed text-muted">
          Ada data yang salah?{" "}
          <WhatsappLink
            message={profileChangeMessage}
            className="rounded font-semibold text-brand-strong underline-offset-2 hover:underline focus-ring"
          >
            Hubungi {CS_CONTACT.salutation}
          </WhatsappLink>{" "}
          untuk memperbaikinya.
        </p>
        <SwitchAccountButton email={user.email} />
      </div>
    </AuthFrame>
  );
}
