import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageLoader } from "@/components/ui/page-loader";
import { env } from "@/config/env";
import { ResetPasswordPage } from "@/features/auth/server";

export const metadata: Metadata = {
  title: "Buat Kata Sandi Baru",
  description: "Atur ulang kata sandi akun QURMA dari tautan email.",
  robots: { index: false, follow: false },
};

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string | string[];
    email?: string | string[];
  }>;
}) {
  if (!env.features.passwordReset) notFound();
  return (
    <Suspense fallback={<PageLoader />}>
      <ResetPasswordPage searchParams={searchParams} />
    </Suspense>
  );
}
