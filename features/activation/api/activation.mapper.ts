import { toPaymentSubmission } from "@/features/payments/api/payment.mapper";
import type { ActivationStatus } from "../lib/types";
import type { ActivationStatusDto } from "./activation.dto";

export function toActivationStatus(dto: ActivationStatusDto): ActivationStatus {
  return {
    accountStatus: dto.account_status,
    participantCode: dto.participant_code ?? null,
    note: dto.status_note?.trim() || null,
    latestSubmission: dto.latest_submission
      ? toPaymentSubmission(dto.latest_submission, "initial")
      : null,
  };
}
