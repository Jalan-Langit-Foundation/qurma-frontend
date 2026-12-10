import type { PaymentMethod } from "@/config/payment";

export type PaymentSubmissionStatus =
  "pending" | "needs_clarification" | "verified" | "rejected";

export type PaymentSubmissionKind = "initial" | "topup";

export interface PaymentSubmission {
  id: number;
  code: string;
  kind: PaymentSubmissionKind;
  method: PaymentMethod;
  amount: number;
  status: PaymentSubmissionStatus;
  note: string | null;
  submittedAt: string;
}
