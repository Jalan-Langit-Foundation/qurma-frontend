import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/config/env";
import { ForgotPasswordForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Lupa Kata Sandi",
  description: "Minta tautan untuk membuat kata sandi baru akun QURMA.",
};

export default function Page() {
  if (!env.features.passwordReset) notFound();
  return <ForgotPasswordForm />;
}
