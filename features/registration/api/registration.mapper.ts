import { toPaymentSubmission } from "@/features/payments/api/payment.mapper";
import type { RegistrationStatus } from "../lib/types";
import type { RegistrationStatusDto } from "./registration.dto";

export function toRegistrationStatus(
  dto: RegistrationStatusDto,
): RegistrationStatus {
  return {
    accountStatus: dto.account_status,
    participantCode: dto.participant_code ?? null,
    note: dto.status_note?.trim() || null,
    latestSubmission: dto.latest_submission
      ? toPaymentSubmission(dto.latest_submission, "initial")
      : null,
  };
}
