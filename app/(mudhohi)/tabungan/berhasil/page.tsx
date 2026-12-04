import { Suspense } from "react";
import type { Metadata } from "next";
import { MemberPageSkeleton } from "@/components/layout";
import { RegistrationSuccessPage } from "@/features/dashboard/server";

export const metadata: Metadata = {
  title: "Pendaftaran Berhasil",
  description: "ID peserta dan langkah setoran pertama Tabungan Qurban.",
};

export default function Page() {
  return (
    <Suspense fallback={<MemberPageSkeleton />}>
      <RegistrationSuccessPage />
    </Suspense>
  );
}
