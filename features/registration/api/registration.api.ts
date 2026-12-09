import "server-only";
import { authedRequest } from "@/lib/api/authed-request";
import { parseResponse } from "@/lib/api/response-schema";
import type { ValidInitialDeposit } from "../lib/initial-deposit";
import type {
  InitialDepositSubmission,
  RegistrationStatus,
} from "../lib/types";
import {
  registrationStatusDtoSchema,
  submitInitialDepositDtoSchema,
} from "./registration.dto";
import { toRegistrationStatus, toSubmission } from "./registration.mapper";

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
  input: ValidInitialDeposit,
): Promise<InitialDepositSubmission> {
  const form = new FormData();
  form.set("saving_id", String(savingId));
  form.set("method", input.method);
  form.set("amount", String(input.amount));
  form.set("proof", input.proof, input.proof.name);

  const data = await authedRequest<unknown>("/registration/initial-deposit", {
    method: "POST",
    body: form,
    timeoutMs: 60_000,
  });
  const { submission } = parseResponse(
    submitInitialDepositDtoSchema,
    data,
    "POST /registration/initial-deposit",
  );
  return toSubmission(submission);
}
