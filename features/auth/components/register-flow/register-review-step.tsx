"use client";

import * as React from "react";
import { ArrowLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { PackageChoiceCards, usePackages } from "@/features/packages";
import {
  QURBAN_FOR_LABELS,
  resolveMudhohiName,
  SAVINGS_PROGRAM,
} from "@/features/savings";
import { formatRupiah } from "@/lib/format";
import { suggestEmail } from "@/lib/email-suggest";
import { formatPhoneDisplay } from "@/lib/phone";
import { registerStepHref } from "../../lib/register-flow";
import { AuthCard } from "../auth-card";
import { AuthFieldset } from "../auth-fieldset";
import { RegisterSteps } from "./register-steps";
import { ConsentStatus, SummaryList } from "./review-summary";
import { SavingPlanCard } from "./saving-plan-card";
import { useRegisterReview } from "./use-register-review";

const MIN_DEPOSIT = formatRupiah(SAVINGS_PROGRAM.minDepositAmount);

/** Langkah 3 dari 4: ringkasan sebelum akun & tabungan dibuat. */
export function RegisterReviewStep() {
  const review = useRegisterReview();
  const packages = usePackages();
  const packageLabelId = React.useId();
  const { account, consent, view, isPending } = review;
  if (!review.ready || !account || !consent) return null;
  const { selected } = view;
  const emailSuggestion = suggestEmail(account.email);

  return (
    <AuthCard
      mode="register"
      next={review.next}
      size="md"
      steps={
        <RegisterSteps
          current="rekap"
          links={{
            data: review.editDataHref,
            persetujuan: registerStepHref("persetujuan", review.next),
          }}
        />
      }
      title="Rekap order"
      description="Periksa kembali data dan pilihan paket Anda sebelum akun dibuat."
    >
      {review.feedback && (
        <FormAlert
          variant={review.feedback.variant}
          message={review.feedback.message}
          onDismiss={review.clearFeedback}
        />
      )}

      {emailSuggestion && (
        <FormAlert
          variant="warning"
          title="Periksa kembali email Anda"
          message={`Maksud Anda ${emailSuggestion}? Email dipakai untuk masuk dan reset kata sandi, jadi harus benar.`}
        >
          <Button
            href={review.editDataHref}
            variant="outline"
            size="sm"
            className="mt-3"
          >
            Ubah Email
          </Button>
        </FormAlert>
      )}

      <AuthFieldset legend="Data pendaftar & mudhohi">
        <SummaryList
          items={[
            { label: "Nama pendaftar", value: account.name },
            {
              label: "Email",
              value: (
                <span className="block text-right">
                  <span className="break-all">{account.email}</span>
                  <span className="mt-0.5 block font-body text-xs font-normal text-muted">
                    Dipakai untuk masuk & reset kata sandi
                  </span>
                </span>
              ),
            },
            { label: "WhatsApp", value: formatPhoneDisplay(account.phone) },
            {
              label: "Qurban",
              value: QURBAN_FOR_LABELS[account.qurban_for],
            },
            {
              label: "Nama mudhohi",
              value: resolveMudhohiName(
                account.qurban_for,
                account.name,
                account.mudhohi_name,
              ),
            },
          ]}
        />
        <Button
          href={review.editDataHref}
          variant="ghost"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
        >
          Ubah data
        </Button>
      </AuthFieldset>

      <div className="h-px bg-slate-100" />

      <AuthFieldset legend="Pilihan domba">
        <div className="space-y-1">
          <p
            id={packageLabelId}
            className="font-heading text-sm font-semibold text-ink"
          >
            Paket domba
          </p>
          <p className="font-body text-xs text-muted">
            Mengikuti paket yang Anda pilih sebelumnya. Ketuk kartu lain untuk
            mengganti.
          </p>
        </div>
        <PackageChoiceCards
          packages={packages}
          selectedId={selected.id}
          onSelect={review.selectPackage}
          labelledBy={packageLabelId}
          disabled={isPending}
        />
        <SummaryList
          items={[
            { label: "Jenis pembayaran", value: "Tabungan Qurban" },
            { label: "Setoran minimum", value: `${MIN_DEPOSIT} per setoran` },
            { label: "Batas pelunasan", value: view.deadlineAt },
          ]}
        />
      </AuthFieldset>

      <SavingPlanCard
        counts={view.depositCounts}
        plannedCount={view.plannedCount}
        plan={view.plan}
        target={selected.target}
        disabled={isPending}
        onSelectCount={review.selectDepositCount}
      />

      <AuthFieldset legend="Status persetujuan S&K">
        <ConsentStatus consent={consent} />
      </AuthFieldset>

      <div className="space-y-4">
        <p className="flex gap-2.5 rounded-2xl bg-surface p-4 font-body text-xs leading-relaxed text-body sm:text-sm">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-strong"
            aria-hidden="true"
          />
          <span>
            Setelah akun dibuat, data diri hanya bisa diubah melalui CS QURMA.
            Pastikan nama, email, WhatsApp, dan nama mudhohi sudah benar.
          </span>
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Button
            href={registerStepHref("persetujuan", review.next)}
            variant="outline"
            size="lg"
            leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
            className="w-full sm:w-auto"
            aria-disabled={isPending || undefined}
          >
            Kembali
          </Button>
          <Button
            type="button"
            variant="primary"
            size="lg"
            className="w-full sm:w-auto"
            isLoading={isPending}
            disabled={!view.plannedCount}
            onClick={review.confirm}
          >
            Konfirmasi &amp; Buat Akun
          </Button>
        </div>
      </div>
    </AuthCard>
  );
}
