import "server-only";
import { toDepositFormData } from "@/features/payments/api/payment.api";
import { toPaymentSubmission } from "@/features/payments/api/payment.mapper";
import type { PaymentSubmission, ValidDepositInput } from "@/features/payments";
import { authedRequest } from "@/lib/api/authed-request";
import { parseResponse } from "@/lib/api/response-schema";
import type { ActivationStatus } from "../lib/types";
import {
  activationStatusDtoSchema,
  submitInitialDepositDtoSchema,
} from "./activation.dto";
import { toActivationStatus } from "./activation.mapper";

export async function getActivationStatus(): Promise<ActivationStatus> {
  const data = await authedRequest<unknown>("/registration/status");
  return toActivationStatus(
    parseResponse(activationStatusDtoSchema, data, "GET /registration/status"),
  );
}

/**
 * Simpan pengajuan setoran awal + bukti (multipart). Status pengajuan
 * "pending"; akun baru aktif setelah Finance memverifikasi dana.
 */
export async function submitInitialDeposit(
  savingId: number,
  input: ValidDepositInput,
): Promise<PaymentSubmission> {
  const data = await authedRequest<unknown>("/registration/initial-deposit", {
    method: "POST",
    body: toDepositFormData(input, { saving_id: String(savingId) }),
    // Unggah berkas di jaringan lambat butuh waktu lebih dari batas default
    timeoutMs: 60_000,
  });
  const { submission } = parseResponse(
    submitInitialDepositDtoSchema,
    data,
    "POST /registration/initial-deposit",
  );
  return toPaymentSubmission(submission, "initial");
}
