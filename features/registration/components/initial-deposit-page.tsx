import "server-only";
import { redirect } from "next/navigation";
import { ROUTES } from "@/config/navigation";
import { AuthCard, RegisterSteps } from "@/features/auth";
import { getCurrentUser } from "@/features/auth/server";
import { getCurrentSaving } from "@/features/savings/server";
import { FormAlert } from "@/components/ui/form-alert";
import { WhatsappLink } from "@/components/layout";
import { Clock3 } from "lucide-react";
import {
  CS_CONTACT,
  toMemberMessageDetails,
  WHATSAPP_MESSAGES,
} from "@/config/contact";
import { Button } from "@/components/ui/button";
import {
  canSubmitInitialDeposit,
  isAccountActive,
} from "../lib/account-status";
import { DepositProofForm, QrisDetails } from "@/features/payments";
import { submitInitialDepositAction } from "../actions";
import { RegistrationSummary } from "./registration-summary";

/** Langkah 4 dari 4: Konfirmasi Setoran Awal. */
export async function InitialDepositPage() {
  const [user, saving] = await Promise.all([
    getCurrentUser(),
    getCurrentSaving(),
  ]);

  if (isAccountActive(user.accountStatus)) redirect(ROUTES.dashboard);
  if (!canSubmitInitialDeposit(user.accountStatus)) {
    redirect(ROUTES.registrationStatus);
  }

  const resubmit = user.accountStatus !== "unpaid";
  const profileChangeMessage = WHATSAPP_MESSAGES.profileChange(
    toMemberMessageDetails(user, saving),
  );

  return (
    <AuthCard
      mode="register"
      next={null}
      size="md"
      showTabs={false}
      // Tanpa tautan ke langkah 1–3: akun sudah dibuat
      steps={<RegisterSteps current="setoran" />}
      title={resubmit ? "Perbarui setoran awal" : "Konfirmasi setoran awal"}
      description="Pilih metode pembayaran, isi nominal yang Anda bayarkan, lalu unggah buktinya. Akun aktif setelah setoran diverifikasi Finance."
    >
      <RegistrationSummary
        participantCode={user.participantCode}
        name={user.name}
        packageName={saving?.packageName ?? null}
        mudhohiName={saving?.mudhohiName ?? null}
        targetAmount={saving?.targetAmount ?? null}
      />

      {saving ? (
        <DepositProofForm
          remaining={saving.remainingAmount}
          qrisPanel={<QrisDetails />}
          action={submitInitialDepositAction}
          amountLabel="Nominal Setoran Awal"
          successUrlPrefix={`${ROUTES.registrationStatus}?terkirim=`}
        />
      ) : (
        <FormAlert
          variant="info"
          title="Tabungan belum tercatat"
          message="Akun Anda sudah dibuat, tetapi pilihan paket belum tersimpan. Hubungi CS QURMA agar tabungan Anda dicatat."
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
          href={ROUTES.registrationStatus}
          variant="ghost"
          size="md"
          leftIcon={<Clock3 className="h-4 w-4" aria-hidden="true" />}
          className="w-full"
        >
          Bayar Nanti, Simpan Pendaftaran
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
      </div>
    </AuthCard>
  );
}
