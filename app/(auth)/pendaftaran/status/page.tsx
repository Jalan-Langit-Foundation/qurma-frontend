import { Suspense } from "react";
import type { Metadata } from "next";
import { PageLoader } from "@/components/ui/page-loader";
import { ActivationStatusPage } from "@/features/activation/server";

export const metadata: Metadata = {
  title: "Status Pendaftaran",
  description: "Status verifikasi setoran awal dan aktivasi akun QURMA.",
  robots: { index: false, follow: false },
};

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ terkirim?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageLoader />}>
      <ActivationStatusPage searchParams={searchParams} />
    </Suspense>
  );
}
