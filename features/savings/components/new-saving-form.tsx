"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DetailRow } from "@/components/ui/detail-list";
import { FormAlert } from "@/components/ui/form-alert";
import { ROUTES } from "@/config/navigation";
import {
  formatWeightRange,
  resolvePackage,
  usePackages,
  type QurbanPackage,
} from "@/features/packages";
import { formatRupiah } from "@/lib/format";
import { useNewSavingForm } from "../hooks/use-new-saving-form";
import { QURBAN_FOR_LABELS } from "../lib/mudhohi";
import { MudhohiFields } from "./mudhohi-fields";
import { PlanInputs } from "./plan-inputs";

function SummaryRow(props: { label: string; children: React.ReactNode }) {
  return <DetailRow {...props} className="items-center" />;
}

interface NewSavingFormViewProps {
  initialPackage: QurbanPackage;
  initialStartMonth: string | null;
  registrantName: string;
}

function NewSavingFormView({
  initialPackage,
  initialStartMonth,
  registrantName,
}: NewSavingFormViewProps) {
  const form = useNewSavingForm({
    initialPackage,
    initialStartMonth,
    registrantName,
  });
  const { feedback, isPending, selectedPackage } = form;

  if (form.isClosed) {
    return (
      <FormAlert
        variant="info"
        title="Periode pendaftaran telah berakhir"
        message={`Batas pelunasan program (${form.deadline}) sudah terlewati. Hubungi CS QURMA untuk informasi program berikutnya.`}
      />
    );
  }

  return (
    <Card className="space-y-6 p-5 shadow-card hover:shadow-card sm:p-8">
      {feedback && (
        <FormAlert
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={form.clearFeedback}
        >
          {feedback.variant === "info" && (
            <Button
              href={ROUTES.dashboard}
              variant="outline"
              size="sm"
              className="mt-3"
            >
              Lihat Dashboard
            </Button>
          )}
        </FormAlert>
      )}

      <PlanInputs
        idPrefix="new-saving"
        packages={form.packages}
        selectedPackage={selectedPackage}
        startMonth={form.startMonth}
        monthOptions={form.monthOptions}
        onSelectPackage={form.setSelectedPackage}
        onSelectStartMonth={form.setStartMonth}
        disabled={isPending}
      />

      <fieldset className="min-w-0 space-y-3">
        <legend className="mb-3 font-heading text-sm font-semibold text-ink">
          Qurban atas nama
        </legend>
        <MudhohiFields
          idPrefix="new-saving"
          qurbanFor={form.qurbanFor}
          onQurbanForChange={form.setQurbanFor}
          registrantName={registrantName}
          nameInputProps={{
            value: form.mudhohiName,
            onChange: (event) => form.setMudhohiName(event.target.value),
          }}
          nameError={form.mudhohiError}
          disabled={isPending}
        />
      </fieldset>

      <dl className="space-y-2.5 rounded-xl border border-slate-100 bg-canvas p-4 font-body text-xs sm:text-sm">
        <SummaryRow label="Atas nama">
          {QURBAN_FOR_LABELS[form.qurbanFor]}
        </SummaryRow>
        <SummaryRow label="Nama mudhohi">
          {form.resolvedMudhohi || "—"}
        </SummaryRow>
        <SummaryRow label="Target dana">
          {formatRupiah(selectedPackage.target)}
        </SummaryRow>
        <SummaryRow label="Target bobot">
          {formatWeightRange(selectedPackage)}
        </SummaryRow>
        <SummaryRow label="Lama menabung">
          {form.tenorMonths ? `${form.tenorMonths} bulan` : "—"}
        </SummaryRow>
        <SummaryRow label="Batas pelunasan">{form.deadline}</SummaryRow>
      </dl>

      <p className="font-body text-xs leading-relaxed text-muted sm:text-sm">
        Nominal setoran per bulan dihitung otomatis oleh sistem dan tampil di
        dashboard setelah tabungan dibuat. Setoran dilakukan langsung ke CS
        QURMA.
      </p>

      <Button
        type="button"
        variant="primary"
        size="md"
        className="w-full justify-center sm:w-auto"
        isLoading={isPending}
        disabled={!form.startMonth}
        onClick={form.submit}
      >
        Buat Tabungan
      </Button>
    </Card>
  );
}

function NewSavingFormWithParams({
  registrantName,
}: {
  registrantName: string;
}) {
  const searchParams = useSearchParams();
  const packages = usePackages();
  return (
    <NewSavingFormView
      initialPackage={resolvePackage(packages, searchParams.get("paket"))}
      initialStartMonth={searchParams.get("mulai")}
      registrantName={registrantName}
    />
  );
}

export function NewSavingForm({ registrantName }: { registrantName: string }) {
  const packages = usePackages();
  return (
    <React.Suspense
      fallback={
        <NewSavingFormView
          initialPackage={resolvePackage(packages, null)}
          initialStartMonth={null}
          registrantName={registrantName}
        />
      }
    >
      <NewSavingFormWithParams registrantName={registrantName} />
    </React.Suspense>
  );
}
