import "server-only";
import { readResetLink } from "../lib/password-reset";
import { ResetPasswordForm } from "./reset-password-form";

/** Membaca ?token=&email= dari tautan email lalu menampilkan form. */
export async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string | string[];
    email?: string | string[];
  }>;
}) {
  return <ResetPasswordForm link={readResetLink(await searchParams)} />;
}
