"use server";

import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { buildWhatsappUrl } from "@/lib/whatsapp/url";
import { PAYMENT_CHANNELS } from "@/config/payment";
import { getCurrentUser } from "@/features/auth/server";
import { getCurrentSaving } from "@/features/savings/server";
import { isSavingInProgress } from "@/features/savings";
import { ApiError, toUserMessage } from "@/lib/api/api-error";
import { formatRupiah } from "@/lib/format";
import { createPaymentSubmission } from "./api/payment.api";
import {
  depositFieldErrors,
  readDepositFormData,
  type DepositActionResult,
} from "./lib/deposit-action";
import { validateDepositInput } from "./lib/deposit-input";

export async function submitDepositAction(
  formData: FormData,
): Promise<DepositActionResult> {
  const [user, saving] = await Promise.all([
    getCurrentUser(),
    getCurrentSaving(),
  ]);

  if (!saving || !isSavingInProgress(saving.status)) {
    return {
      ok: false,
      message:
        "Tabungan Anda tidak sedang berjalan, jadi setoran tidak dapat diajukan.",
    };
  }

  const validation = validateDepositInput(
    readDepositFormData(formData),
    saving.remainingAmount,
  );
  if (!validation.ok) {
    return {
      ok: false,
      message: "Data setoran belum lengkap. Silakan periksa kembali.",
      fieldErrors: validation.fieldErrors,
    };
  }

  try {
    const submission = await createPaymentSubmission(
      saving.id,
      validation.data,
    );
    const message = WHATSAPP_MESSAGES.depositSubmissionConfirmation({
      kind: "topup",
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
      console.error("[payments] pengajuan setoran gagal disimpan:", error);
    }
    return {
      ok: false,
      message: toUserMessage(error),
      fieldErrors: depositFieldErrors(error),
    };
  }
}
