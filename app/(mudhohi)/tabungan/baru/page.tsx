import { Suspense } from "react";
import type { Metadata } from "next";
import { Wallet } from "lucide-react";
import { MemberPageSkeleton, PagePlaceholder } from "@/components/layout";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { buildWhatsappUrl } from "@/lib/whatsapp/url";
import { ROUTES } from "@/config/navigation";
import { getEnrollmentWindow } from "@/features/program/server";
import { NewSavingPage, EnrollmentClosed } from "@/features/savings/server";

export const metadata: Metadata = {
  title: "Buat Tabungan Qurban",
  description: "Pilih paket qurban dan bulan mulai menabung.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const enrollment = await getEnrollmentWindow();

  if (enrollment.state === "closed") {
    return <EnrollmentClosed deadline={enrollment.deadline} />;
  }

  if (enrollment.state === "not_opened") {
    return (
      <PagePlaceholder
        eyebrow="Tabungan Qurban"
        title="Buat Tabungan Baru"
        icon={<Wallet className="h-6 w-6" aria-hidden="true" />}
        description="Pendaftaran tabungan online belum dibuka. Sementara ini, pendaftaran dibantu langsung oleh CS QURMA melalui WhatsApp."
        backLink={{ href: ROUTES.dashboard, label: "Kembali ke Dashboard" }}
        actions={[
          {
            label: "Daftar via WhatsApp",
            href: buildWhatsappUrl(WHATSAPP_MESSAGES.general),
            external: true,
          },
        ]}
      />
    );
  }

  return (
    <Suspense fallback={<MemberPageSkeleton />}>
      <NewSavingPage searchParams={searchParams} />
    </Suspense>
  );
}
