"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { WhatsappLink } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormAlert } from "@/components/ui/form-alert";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { TermsReader, type TermsDocument } from "@/features/legal";
import { formatTanggal } from "@/lib/format";
import { useAuthParams } from "../../hooks/use-auth-params";
import { buildConsentLabels, registerStepHref } from "../../lib/register-flow";
import { AuthCard } from "../auth-card";
import { useRegisterFlow } from "./register-flow-provider";
import { RegisterSteps } from "./register-steps";
import { useRegisterGuard } from "./use-register-guard";

interface RegisterTermsStepProps {
  terms: TermsDocument;
  /** Mis. "7 Mei 2027 pukul 23.59 WIB" */
  deadlineAt: string;
}

/**
 * Langkah 2: baca seluruh S&K di kotak bergulir (progress bar baca),
 * lalu dua persetujuan terpisah yang baru aktif setelah terbaca 100%.
 */
export function RegisterTermsStep({
  terms,
  deadlineAt,
}: RegisterTermsStepProps) {
  const router = useRouter();
  const { next } = useAuthParams();
  const ready = useRegisterGuard("persetujuan", next);
  const { consent, saveConsent } = useRegisterFlow();
  const labels = buildConsentLabels(deadlineAt);

  const [agreeTerms, setAgreeTerms] = React.useState(false);
  const [agreeTransfer, setAgreeTransfer] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const [hasRead, setHasRead] = React.useState(consent !== null);
  const markRead = React.useCallback(() => setHasRead(true), []);

  if (!ready) return null;

  const termsError =
    submitted && !agreeTerms
      ? "Centang persetujuan Syarat & Ketentuan untuk melanjutkan."
      : undefined;
  const needsConsultation = submitted && agreeTerms && !agreeTransfer;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!hasRead || !agreeTerms || !agreeTransfer) return;
    saveConsent({
      termsVersion: terms.updatedAt,
      acceptedAt: new Date().toISOString(),
      terms: true,
      sedekahTransfer: true,
    });
    router.push(registerStepHref("rekap", next));
  };

  return (
    <AuthCard
      mode="register"
      next={next}
      size="md"
      steps={
        <RegisterSteps
          current="persetujuan"
          links={{ data: registerStepHref("data", next) }}
        />
      }
      title="Baca & setujui Syarat & Ketentuan"
      description="Gulir kotak S&K hingga 100%, lalu berikan dua persetujuan di bawahnya."
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-body text-xs text-muted sm:text-sm">
        <span>Versi {formatTanggal(terms.updatedAt)}</span>
        {terms.draftNote && (
          <span className="rounded-full bg-surface px-3 py-1">
            {terms.draftNote}
          </span>
        )}
      </div>

      <TermsReader terms={terms} onReadComplete={markRead} />

      <form onSubmit={submit} noValidate className="space-y-5">
        <fieldset className="space-y-4 rounded-2xl border border-brand-line bg-brand-mist p-4 sm:p-5">
          <legend className="sr-only">Persetujuan</legend>
          {!hasRead && (
            <p
              id="consent-locked-hint"
              className="rounded-xl bg-white px-3 py-2 font-body text-xs leading-relaxed text-body sm:text-sm"
            >
              Persetujuan aktif setelah S&amp;K dibaca hingga 100%.
            </p>
          )}
          <p className="font-heading text-xs font-semibold tracking-wider text-brand-strong uppercase">
            Persetujuan 1 · Umum
          </p>
          <Checkbox
            id="consent-terms"
            checked={agreeTerms}
            onChange={(event) => setAgreeTerms(event.target.checked)}
            label={labels.terms}
            error={termsError}
            disabled={!hasRead}
            aria-describedby={hasRead ? undefined : "consent-locked-hint"}
          />
          <div className="h-px bg-brand-line" />
          <p className="font-heading text-xs font-semibold tracking-wider text-brand-strong uppercase">
            Persetujuan 2 · Khusus pengalihan saldo
          </p>
          <Checkbox
            id="consent-sedekah"
            checked={agreeTransfer}
            onChange={(event) => setAgreeTransfer(event.target.checked)}
            label={labels.sedekahTransfer}
            disabled={!hasRead}
            aria-describedby={hasRead ? undefined : "consent-locked-hint"}
          />
          <p className="font-body text-xs leading-relaxed text-muted">
            Keberatan dengan ketentuan ini?{" "}
            <WhatsappLink
              message={WHATSAPP_MESSAGES.sedekahConsultation}
              className="rounded font-semibold text-brand-strong underline-offset-2 hover:underline focus-ring"
            >
              Konsultasi dengan CS QURMA
            </WhatsappLink>
          </p>
        </fieldset>

        {needsConsultation && (
          <FormAlert
            variant="info"
            title="Persetujuan pengalihan saldo diperlukan"
            message="Tabungan Qurban online mensyaratkan persetujuan khusus ini. Bila Anda belum setuju, silakan konsultasikan pilihan lain dengan CS QURMA."
          >
            <WhatsappLink
              message={WHATSAPP_MESSAGES.sedekahConsultation}
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-whatsapp px-4 font-heading text-sm font-semibold text-white hover:bg-whatsapp-hover focus-ring"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Konsultasi via WhatsApp
            </WhatsappLink>
          </FormAlert>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Button
            href={registerStepHref("data", next)}
            variant="outline"
            size="lg"
            leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
            className="w-full sm:w-auto"
          >
            Ubah Data
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={!hasRead}
            className="w-full sm:w-auto"
          >
            Setujui &amp; Lanjutkan
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
