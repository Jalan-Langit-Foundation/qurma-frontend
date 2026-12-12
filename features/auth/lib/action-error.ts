import "server-only";
import type { z } from "zod";
import { ApiError, toUserMessage } from "@/lib/api/api-error";
import { DEFAULT_RETRY_AFTER_SECONDS } from "@/lib/api/retry-after";
import { zodFieldErrors } from "@/lib/validation";
import type { AuthActionError } from "./types";

const INVALID_INPUT_MESSAGE =
  "Data yang diisi belum sesuai. Silakan periksa kembali.";

/** Isian gagal validasi Zod di server → pesan umum + galat per kolom. */
export function invalidInputError(error: z.ZodError): AuthActionError {
  return {
    ok: false,
    message: INVALID_INPUT_MESSAGE,
    fieldErrors: zodFieldErrors(error),
  };
}

/** Galat dari backend → pesan ramah, galat per kolom, dan jeda bila 429. */
export function toActionError(error: unknown): AuthActionError {
  if (error instanceof ApiError) {
    return {
      ok: false,
      message: toUserMessage(error),
      fieldErrors: error.fieldErrors,
      ...(error.kind === "rate_limited" && {
        retryAfterSeconds:
          error.retryAfterSeconds ?? DEFAULT_RETRY_AFTER_SECONDS,
      }),
    };
  }
  console.error("[auth] kesalahan tak terduga:", error);
  return { ok: false, message: toUserMessage(error) };
}

/** Validasi Rekap Order gagal: pesan umum saja (isian dicek di langkah 1). */
export const INVALID_ORDER_ERROR: AuthActionError = {
  ok: false,
  message: INVALID_INPUT_MESSAGE,
};
