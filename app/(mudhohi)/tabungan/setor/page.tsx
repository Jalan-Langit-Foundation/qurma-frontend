import { Suspense } from "react";
import type { Metadata } from "next";
import { MemberPageSkeleton } from "@/components/layout";
import { AddDepositPage } from "@/features/payments/server";

export const metadata: Metadata = {
  title: "Tambah Setoran",
  description: "Ajukan setoran tabungan qurban dengan bukti pembayaran.",
};

export default function Page() {
  return (
    <Suspense fallback={<MemberPageSkeleton />}>
      <AddDepositPage />
    </Suspense>
  );
}
