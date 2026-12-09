import type {
  InitialDepositSubmission,
  RegistrationStatus,
} from "../lib/types";
import type { RegistrationStatusDto, SubmissionDto } from "./registration.dto";

export function toSubmission(dto: SubmissionDto): InitialDepositSubmission {
  return {
    id: dto.id,
    code: dto.code,
    method: dto.method,
    amount: dto.amount,
    status: dto.status,
    note: dto.note?.trim() || null,
    submittedAt: dto.submitted_at,
  };
}

export function toRegistrationStatus(
  dto: RegistrationStatusDto,
): RegistrationStatus {
  return {
    accountStatus: dto.account_status,
    participantCode: dto.participant_code ?? null,
    note: dto.status_note?.trim() || null,
    latestSubmission: dto.latest_submission
      ? toSubmission(dto.latest_submission)
      : null,
  };
}
