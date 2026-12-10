"use server";

import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { buildWhatsappUrl } from "@/lib/whatsapp/url";
import { PAYMENT_CHANNELS } from "@/config/payment";
import { getCurrentUser } from "@/features/auth/server";
import {
  depositFieldErrors,
  readDepositFormData,
  validateDepositInput,
  type DepositActionResult,
} from "@/features/payments";
import { getCurrentSaving } from "@/features/savings/server";
import { ApiError, toUserMessage } from "@/lib/api/api-error";
import { formatRupiah } from "@/lib/format";
import { submitInitialDeposit } from "./api/activation.api";
import { canSubmitInitialDeposit } from "./lib/account-status";

export async function submitInitialDepositAction(
  formData: FormData,
): Promise<DepositActionResult> {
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

  const validation = validateDepositInput(
    readDepositFormData(formData),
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
    const message = WHATSAPP_MESSAGES.depositSubmissionConfirmation({
      kind: "initial",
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
      console.error("[activation] setoran awal gagal disimpan:", error);
    }
    return {
      ok: false,
      message: toUserMessage(error),
      fieldErrors: depositFieldErrors(error),
    };
  }
}
