import type { AccountStatus } from "@/features/auth";
import type { PaymentSubmission } from "@/features/payments";

export interface RegistrationStatus {
  accountStatus: AccountStatus;
  participantCode: string | null;
  note: string | null;
  latestSubmission: PaymentSubmission | null;
}
