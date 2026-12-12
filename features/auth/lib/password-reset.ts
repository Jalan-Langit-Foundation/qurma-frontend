/** Pesan sukses lupa kata sandi: sama untuk email terdaftar maupun tidak. */
export const FORGOT_PASSWORD_SENT_MESSAGE =
  "Jika email terdaftar, tautan untuk mengatur ulang kata sandi sudah kami kirim. Tautan berlaku 60 menit.";

export const RESET_LINK_INVALID_MESSAGE =
  "Tautan atur ulang tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.";

/** Galat backend milik token (bukan field form) → tautan perlu diminta ulang. */
export function isResetTokenError(
  fieldErrors: Record<string, string> | undefined,
): boolean {
  return Boolean(fieldErrors?.token || fieldErrors?.email);
}

/** ?token=…&email=… dari tautan email; null bila tidak lengkap. */
export function readResetLink(params: {
  token?: string | string[] | null;
  email?: string | string[] | null;
}): { token: string; email: string } | null {
  const first = (value: string | string[] | null | undefined) =>
    (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  const token = first(params.token);
  const email = first(params.email);
  return token && email ? { token, email } : null;
}
