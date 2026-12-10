import "server-only";
import { ApiError } from "@/lib/api/api-error";
import { authedRequest } from "@/lib/api/authed-request";
import { parseResponse } from "@/lib/api/response-schema";
import type { ValidDepositInput } from "../lib/deposit-input";
import type { PaymentSubmission } from "../lib/types";
import {
  createPaymentSubmissionDtoSchema,
  paymentSubmissionListDtoSchema,
} from "./payment.dto";
import { toPaymentSubmission } from "./payment.mapper";

/** Isi multipart yang sama untuk setoran awal & Tambah Setoran. */
export function toDepositFormData(
  input: ValidDepositInput,
  extra: Record<string, string> = {},
): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(extra)) form.set(key, value);
  form.set("method", input.method);
  form.set("amount", String(input.amount));
  form.set("proof", input.proof, input.proof.name);
  return form;
}

/**
 * Riwayat pengajuan pembayaran (terbaru dulu). Backend lama belum punya
 * endpoint ini → daftar kosong, dashboard tetap tampil.
 */
export async function getPaymentSubmissions(
  savingId: number,
): Promise<PaymentSubmission[]> {
  try {
    const data = await authedRequest<unknown>(
      `/savings/${savingId}/payment-submissions`,
    );
    return parseResponse(
      paymentSubmissionListDtoSchema,
      data,
      "GET /savings/{id}/payment-submissions",
    ).submissions.map((dto) => toPaymentSubmission(dto));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return [];
    throw error;
  }
}

/** Tambah Setoran: simpan pengajuan + bukti berstatus pending. */
export async function createPaymentSubmission(
  savingId: number,
  input: ValidDepositInput,
): Promise<PaymentSubmission> {
  const data = await authedRequest<unknown>(
    `/savings/${savingId}/payment-submissions`,
    {
      method: "POST",
      body: toDepositFormData(input),
      timeoutMs: 60_000,
    },
  );
  const { submission } = parseResponse(
    createPaymentSubmissionDtoSchema,
    data,
    "POST /savings/{id}/payment-submissions",
  );
  return toPaymentSubmission(submission, "topup");
}
