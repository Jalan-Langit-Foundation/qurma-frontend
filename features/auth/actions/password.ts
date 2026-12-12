"use server";

import { redirect } from "next/navigation";
import { env } from "@/config/env";
import { ROUTES } from "@/config/navigation";
import { forgotPasswordRequest, resetPasswordRequest } from "../api/auth.api";
import { invalidInputError, toActionError } from "../lib/action-error";
import {
  FORGOT_PASSWORD_SENT_MESSAGE,
  isResetTokenError,
  RESET_LINK_INVALID_MESSAGE,
} from "../lib/password-reset";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormData,
  type ResetPasswordFormData,
} from "../lib/schemas";
import type { AuthActionError } from "../lib/types";

const PASSWORD_RESET_OFF: AuthActionError = {
  ok: false,
  message:
    "Atur ulang kata sandi lewat email belum tersedia. Silakan hubungi CS QURMA.",
};

/** Lupa kata sandi: kirim tautan atur ulang ke email. */
export async function forgotPasswordAction(
  input: ForgotPasswordFormData,
): Promise<{ ok: true; message: string } | AuthActionError> {
  if (!env.features.passwordReset) return PASSWORD_RESET_OFF;

  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return invalidInputError(parsed.error);
  }

  try {
    await forgotPasswordRequest(parsed.data.email);
  } catch (error) {
    return toActionError(error);
  }
  return { ok: true, message: FORGOT_PASSWORD_SENT_MESSAGE };
}

export type ResetPasswordResult = AuthActionError & { linkInvalid?: boolean };

export async function resetPasswordAction(
  link: { token: string; email: string },
  input: ResetPasswordFormData,
): Promise<ResetPasswordResult> {
  if (!env.features.passwordReset) return PASSWORD_RESET_OFF;

  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return invalidInputError(parsed.error);
  }

  try {
    await resetPasswordRequest({
      email: link.email,
      token: link.token,
      ...parsed.data,
    });
  } catch (error) {
    const failure = toActionError(error);
    if (isResetTokenError(failure.fieldErrors)) {
      return {
        ok: false,
        message: RESET_LINK_INVALID_MESSAGE,
        linkInvalid: true,
      };
    }
    return failure;
  }

  redirect(`${ROUTES.login}?reset=1`);
}
