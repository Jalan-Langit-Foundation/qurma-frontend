import { z } from "zod";
import { PAYMENT_METHODS } from "@/config/payment";
import { apiNumber } from "@/lib/api/response-schema";

export const paymentSubmissionDtoSchema = z.object({
  id: z.number().int(),
  code: z.string().min(1),
  kind: z.enum(["initial", "topup"]).nullish(),
  method: z.enum(PAYMENT_METHODS),
  amount: apiNumber,

  status: z
    .enum(["pending", "needs_clarification", "verified", "rejected"])
    .nullish(),
  note: z.string().nullish(),
  submitted_at: z.string(),
});
export type PaymentSubmissionDto = z.infer<typeof paymentSubmissionDtoSchema>;

/** GET /savings/{id}/payment-submissions → data */
export const paymentSubmissionListDtoSchema = z.object({
  submissions: z.array(paymentSubmissionDtoSchema),
});

/** POST /savings/{id}/payment-submissions (multipart) → data */
export const createPaymentSubmissionDtoSchema = z.object({
  submission: paymentSubmissionDtoSchema,
});
