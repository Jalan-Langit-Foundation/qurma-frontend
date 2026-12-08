"use client";

import * as React from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Select } from "@/components/ui/select";
import { formatWeightRange } from "@/features/packages";
import {
  QURBAN_FOR_LABELS,
  resolveMudhohiName,
  SAVINGS_PROGRAM,
} from "@/features/savings";
import { formatRupiah } from "@/lib/format";
import { formatPhoneDisplay } from "@/lib/phone";
import { AuthCard } from "../auth-card";
import { AuthFieldset } from "../auth-fieldset";
import { RegisterSteps } from "./register-steps";
import { ConsentStatus, SummaryList } from "./review-summary";
import { SavingPlanCard } from "./saving-plan-card";
import { useRegisterReview } from "./use-register-review";

const MIN_DEPOSIT = formatRupiah(SAVINGS_PROGRAM.minDepositAmount);

/** Langkah 3 dari 3: ringkasan sebelum akun & tabungan dibuat. */
export function RegisterReviewStep() {
  const review = useRegisterReview();
  const { account, consent, view, isPending } = review;
  if (!review.ready || !account || !consent) return null;
  const { selected } = view;

  return (
    <AuthCard
      mode="register"
      next={review.next}
      size="md"
      steps={<RegisterSteps current="rekap" />}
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

      <AuthFieldset legend="Data pendaftar & mudhohi">
        <SummaryList
          items={[
            { label: "Nama pendaftar", value: account.name },
            {
              label: "Email",
              value: <span className="break-all">{account.email}</span>,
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
        <Select
          id="review-package"
          label="Paket domba"
          options={view.packageOptions}
          value={selected.id}
          onChange={review.selectPackage}
          disabled={isPending}
          helperText="Mengikuti paket yang Anda pilih sebelumnya. Bisa diubah di sini."
        />
        <SummaryList
          items={[
            { label: "Harga paket", value: formatRupiah(selected.target) },
            { label: "Target bobot", value: formatWeightRange(selected) },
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

      <Button
        type="button"
        variant="primary"
        size="lg"
        className="w-full"
        isLoading={isPending}
        disabled={!view.plannedCount}
        onClick={review.confirm}
      >
        Konfirmasi &amp; Buat Akun
      </Button>
    </AuthCard>
  );
}
