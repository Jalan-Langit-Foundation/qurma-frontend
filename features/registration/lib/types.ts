import type { AccountStatus } from "@/features/auth";
import type { PaymentMethod } from "@/config/payment";

export type SubmissionStatus = "pending" | "needs_clarification" | "verified";

export interface InitialDepositSubmission {
  id: number;
  code: string;
  method: PaymentMethod;
  amount: number;
  status: SubmissionStatus;
  note: string | null;
  submittedAt: string;
}

export interface RegistrationStatus {
  accountStatus: AccountStatus;
  participantCode: string | null;
  note: string | null;
  latestSubmission: InitialDepositSubmission | null;
}
