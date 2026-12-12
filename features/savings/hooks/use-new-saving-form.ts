"use client";

import * as React from "react";
import { usePackages, type QurbanPackage } from "@/features/packages";
import { getPaymentDeadline, useProgramSchedule } from "@/features/program";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import { createSavingAction } from "../actions";
import {
  EMPTY_MUDHOHI_FIELDS,
  resolveMudhohiName,
  validateMudhohiInput,
  type QurbanFor,
} from "../lib/mudhohi";
import { toStartMonthSelectOptions } from "../lib/start-months";
import { formatYearMonth } from "../lib/year-month";
import { useSavingSimulation } from "./use-saving-simulation";

interface UseNewSavingFormOptions {
  initialPackage: QurbanPackage;
  initialStartMonth: string | null;
  registrantName: string;
}

/**
 * Logika form "Buat Tabungan Baru": pilihan paket & bulan mulai, simulasi,
 * batas pelunasan, atas nama mudhohi, validasi, dan pengiriman ke server.
 * Komponen form tinggal menampilkan hasilnya.
 */
export function useNewSavingForm({
  initialPackage,
  initialStartMonth,
  registrantName,
}: UseNewSavingFormOptions) {
  const packages = usePackages();
  const [selectedPackage, setSelectedPackage] = React.useState(initialPackage);
  const [requestedStartMonth, setRequestedStartMonth] =
    React.useState(initialStartMonth);
  const [qurbanFor, setQurbanForState] = React.useState<QurbanFor>(
    EMPTY_MUDHOHI_FIELDS.qurban_for,
  );
  const [mudhohiName, setMudhohiNameState] = React.useState("");
  const [mudhohiError, setMudhohiError] = React.useState<string>();
  const { feedback, clearFeedback, run } = useActionFeedback();
  const [isPending, startTransition] = React.useTransition();

  const simulation = useSavingSimulation({
    target: selectedPackage.target,
    requestedStartMonth,
  });

  const schedule = useProgramSchedule();
  const paymentDeadline = getPaymentDeadline(schedule);
  const deadline = `${paymentDeadline.isEstimate ? "±" : ""}${paymentDeadline.dateLabel}`;
  const lastMonth = formatYearMonth(schedule.lastInstallmentMonth);

  const hasOptions =
    simulation.status === "ready" || simulation.status === "error";
  const startMonth = hasOptions ? simulation.startMonth : undefined;
  const activeOption = hasOptions
    ? simulation.startMonthOptions.find((option) => option.value === startMonth)
    : undefined;
  const monthOptions = hasOptions
    ? toStartMonthSelectOptions(simulation.startMonthOptions, lastMonth)
    : [];

  const setQurbanFor = (value: QurbanFor) => {
    setQurbanForState(value);
    setMudhohiError(undefined);
  };

  const setMudhohiName = (value: string) => {
    setMudhohiNameState(value);
    setMudhohiError(undefined);
  };

  const submit = () => {
    if (!startMonth) return;
    // Aturan sama dengan server: wajib, huruf saja, panjang & penulisan wajar
    const mudhohiProblem = validateMudhohiInput({
      qurban_for: qurbanFor,
      mudhohi_name: mudhohiName,
    });
    if (mudhohiProblem) {
      setMudhohiError(mudhohiProblem);
      return;
    }
    setMudhohiError(undefined);
    startTransition(() =>
      run(
        () =>
          createSavingAction({
            packageId: selectedPackage.id,
            startMonth,
            qurbanFor,
            mudhohiName,
          }),
        {
          // Sudah punya tabungan aktif → bukan kesalahan, arahkan ke dashboard
          toFeedback: ({ message, hasActiveSaving }) => ({
            variant: hasActiveSaving ? "info" : "error",
            message,
          }),
        },
      ),
    );
  };

  return {
    packages,
    isClosed: simulation.status === "closed",
    selectedPackage,
    setSelectedPackage,
    startMonth,
    setStartMonth: setRequestedStartMonth,
    monthOptions,
    tenorMonths: activeOption?.tenorMonths ?? null,
    deadline,
    qurbanFor,
    setQurbanFor,
    mudhohiName,
    setMudhohiName,
    mudhohiError,
    resolvedMudhohi: resolveMudhohiName(qurbanFor, registrantName, mudhohiName),
    feedback,
    clearFeedback,
    isPending,
    submit,
  };
}
