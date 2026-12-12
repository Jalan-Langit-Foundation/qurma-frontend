import type { AccountStatus } from "@/features/auth";
import type { PaymentSubmission } from "@/features/payments";

export interface ActivationStatus {
  accountStatus: AccountStatus;
  participantCode: string | null;
  note: string | null;
  latestSubmission: PaymentSubmission | null;
}
