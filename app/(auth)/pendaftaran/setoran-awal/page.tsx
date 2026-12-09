import { Suspense } from "react";
import type { Metadata } from "next";
import { PageLoader } from "@/components/ui/page-loader";
import { InitialDepositPage } from "@/features/registration/server";

export const metadata: Metadata = {
  title: "Setoran Awal",
  description:
    "Langkah 4 pendaftaran: pilih metode pembayaran, isi nominal, dan unggah bukti setoran awal.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <InitialDepositPage />
    </Suspense>
  );
}
