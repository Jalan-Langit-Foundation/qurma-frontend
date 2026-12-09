"use server";

import { buildWhatsappUrl, WHATSAPP_MESSAGES } from "@/config/contact";
import { PAYMENT_CHANNELS } from "@/config/payment";
import { getCurrentUser } from "@/features/auth/server";
import { getCurrentSaving } from "@/features/savings/server";
import { ApiError, toUserMessage } from "@/lib/api/api-error";
import { formatRupiah } from "@/lib/format";
import { submitInitialDeposit } from "./api/registration.api";
import { canSubmitInitialDeposit } from "./lib/account-status";
import {
  parseRupiahInput,
  validateInitialDeposit,
  type InitialDepositField,
} from "./lib/initial-deposit";

export type SubmitInitialDepositResult =
  | {
      ok: true;
      /** ID Transaksi yang disimpan backend */
      submissionCode: string;
      /** Pesan WhatsApp berisi ID Peserta & ID Transaksi */
      whatsappUrl: string;
    }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<InitialDepositField, string>>;
    };

/**
 * Langkah 4: simpan pengajuan setoran awal + bukti. WhatsApp CS baru dibuka
 * oleh klien SETELAH fungsi ini berhasil, jadi CS selalu bisa menemukan
 * transaksi lewat ID Transaksi di pesan.
 */
export async function submitInitialDepositAction(
  formData: FormData,
): Promise<SubmitInitialDepositResult> {
  const [user, saving] = await Promise.all([
    getCurrentUser(),
    getCurrentSaving(),
  ]);

  if (!canSubmitInitialDeposit(user.accountStatus)) {
    return {
      ok: false,
      message:
        "Setoran awal Anda sudah diverifikasi. Tidak perlu dikirim lagi.",
    };
  }
  if (!saving) {
    return {
      ok: false,
      message:
        "Tabungan Anda belum tercatat. Silakan hubungi CS QURMA melalui WhatsApp.",
    };
  }

  const proof = formData.get("proof");
  const validation = validateInitialDeposit(
    {
      method: String(formData.get("method") ?? ""),
      amount: parseRupiahInput(String(formData.get("amount") ?? "")),
      proof: proof instanceof File ? proof : null,
    },
    saving.remainingAmount,
  );
  if (!validation.ok) {
    return {
      ok: false,
      message: "Data setoran awal belum lengkap. Silakan periksa kembali.",
      fieldErrors: validation.fieldErrors,
    };
  }

  try {
    const submission = await submitInitialDeposit(saving.id, validation.data);
    const message = WHATSAPP_MESSAGES.initialDepositConfirmation({
      name: user.name,
      participantCode: user.participantCode,
      submissionCode: submission.code,
      packageName: saving.packageName,
      mudhohiName: saving.mudhohiName,
      methodLabel: PAYMENT_CHANNELS[submission.method].label,
      amount: formatRupiah(submission.amount),
    });
    return {
      ok: true,
      submissionCode: submission.code,
      whatsappUrl: buildWhatsappUrl(message),
    };
  } catch (error) {
    if (!(error instanceof ApiError)) {
      console.error("[registration] setoran awal gagal disimpan:", error);
    }
    const fieldErrors =
      error instanceof ApiError
        ? pickFieldErrors(error.fieldErrors)
        : undefined;
    return { ok: false, message: toUserMessage(error), fieldErrors };
  }
}

function pickFieldErrors(
  errors: Record<string, string>,
): Partial<Record<InitialDepositField, string>> | undefined {
  const picked: Partial<Record<InitialDepositField, string>> = {};
  for (const field of ["method", "amount", "proof"] as const) {
    if (errors[field]) picked[field] = errors[field];
  }
  return Object.keys(picked).length > 0 ? picked : undefined;
}
