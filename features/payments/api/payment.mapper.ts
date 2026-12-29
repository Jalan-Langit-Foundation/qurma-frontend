import type { PaymentSubmission, PaymentSubmissionKind } from "../lib/types";
import type { PaymentSubmissionDto } from "./payment.dto";

export function toPaymentSubmission(
  dto: PaymentSubmissionDto,
  fallbackKind: PaymentSubmissionKind = "topup",
): PaymentSubmission {
  return {
    id: dto.id,
    code: dto.code,
    kind: dto.kind ?? fallbackKind,
    method: dto.method,
    amount: dto.amount,
    status: dto.status ?? "pending",
    note: dto.note?.trim() || null,
    submittedAt: dto.submitted_at,
  };
}
