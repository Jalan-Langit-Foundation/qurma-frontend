import { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterReviewStep } from "@/features/auth";

export const metadata: Metadata = {
  title: "Rekap Order",
  description:
    "Langkah 3 pendaftaran: periksa data, paket, dan rencana tabungan.",
};

export default function RegisterReviewPage() {
  return (
    <Suspense fallback={null}>
      <RegisterReviewStep />
    </Suspense>
  );
}
