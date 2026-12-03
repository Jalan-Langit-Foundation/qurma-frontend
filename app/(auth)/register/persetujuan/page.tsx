import { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterTermsStep } from "@/features/auth";
import { buildTerms } from "@/features/legal";
import { getPaymentDeadline } from "@/features/program";
import { getProgram } from "@/features/program/server";
import { SAVINGS_POLICY } from "@/features/savings";

export const metadata: Metadata = {
  title: "Persetujuan Syarat & Ketentuan",
  description:
    "Langkah 2 pendaftaran: baca dan setujui Syarat & Ketentuan Tabungan QURMA.",
};

export default async function RegisterTermsPage() {
  const { packages, schedule } = await getProgram();
  const paymentDeadline = getPaymentDeadline(schedule);
  const terms = buildTerms({
    packages,
    paymentDeadline,
    schedule,
    websiteRegistration: true,
  });

  return (
    <Suspense fallback={null}>
      <RegisterTermsStep
        terms={terms}
        deadlineAt={`${paymentDeadline.label} pukul ${SAVINGS_POLICY.cutoffTime}`}
      />
    </Suspense>
  );
}
