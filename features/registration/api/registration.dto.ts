import { z } from "zod";
import { ACCOUNT_STATUSES } from "@/features/auth";
import { paymentSubmissionDtoSchema } from "@/features/payments/api/payment.dto";

/** GET /registration/status → data */
export const registrationStatusDtoSchema = z.object({
  account_status: z.enum(ACCOUNT_STATUSES),
  participant_code: z.string().nullish(),
  status_note: z.string().nullish(),
  latest_submission: paymentSubmissionDtoSchema.nullish(),
});
export type RegistrationStatusDto = z.infer<typeof registrationStatusDtoSchema>;

/** POST /registration/initial-deposit (multipart) → data */
export const submitInitialDepositDtoSchema = z.object({
  submission: paymentSubmissionDtoSchema,
  account_status: z.enum(ACCOUNT_STATUSES),
  participant_code: z.string().nullish(),
});
