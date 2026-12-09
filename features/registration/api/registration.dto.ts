import { z } from "zod";
import { PAYMENT_METHODS } from "@/config/payment";
import { ACCOUNT_STATUSES } from "@/features/auth";
import { apiNumber } from "@/lib/api/response-schema";

export const submissionDtoSchema = z.object({
  id: z.number().int(),
  code: z.string().min(1),
  method: z.enum(PAYMENT_METHODS),
  amount: apiNumber,
  status: z.enum(["pending", "needs_clarification", "verified"]),
  note: z.string().nullish(),
  submitted_at: z.string(),
});
export type SubmissionDto = z.infer<typeof submissionDtoSchema>;

/** GET /registration/status → data */
export const registrationStatusDtoSchema = z.object({
  account_status: z.enum(ACCOUNT_STATUSES),
  participant_code: z.string().nullish(),
  status_note: z.string().nullish(),
  latest_submission: submissionDtoSchema.nullish(),
});
export type RegistrationStatusDto = z.infer<typeof registrationStatusDtoSchema>;

/** POST /registration/initial-deposit (multipart) → data */
export const submitInitialDepositDtoSchema = z.object({
  submission: submissionDtoSchema,
  account_status: z.enum(ACCOUNT_STATUSES),
  participant_code: z.string().nullish(),
});
