import "server-only";
import { toDepositFormData } from "@/features/payments/api/payment.api";
import { toPaymentSubmission } from "@/features/payments/api/payment.mapper";
import type { PaymentSubmission, ValidDepositInput } from "@/features/payments";
import { authedRequest } from "@/lib/api/authed-request";
import { parseResponse } from "@/lib/api/response-schema";
import type { RegistrationStatus } from "../lib/types";
import {
  registrationStatusDtoSchema,
  submitInitialDepositDtoSchema,
} from "./registration.dto";
import { toRegistrationStatus } from "./registration.mapper";

export async function getRegistrationStatus(): Promise<RegistrationStatus> {
  const data = await authedRequest<unknown>("/registration/status");
  return toRegistrationStatus(
    parseResponse(
      registrationStatusDtoSchema,
      data,
      "GET /registration/status",
    ),
  );
}

export async function submitInitialDeposit(
  savingId: number,
  input: ValidDepositInput,
): Promise<PaymentSubmission> {
  const data = await authedRequest<unknown>("/registration/initial-deposit", {
    method: "POST",
    body: toDepositFormData(input, { saving_id: String(savingId) }),

    timeoutMs: 60_000,
  });
  const { submission } = parseResponse(
    submitInitialDepositDtoSchema,
    data,
    "POST /registration/initial-deposit",
  );
  return toPaymentSubmission(submission, "initial");
}
