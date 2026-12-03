import { z } from "zod";
import { apiNumber } from "@/lib/api/response-schema";

/** "YYYY-MM-DD" */
const apiDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "format tanggal harus YYYY-MM-DD");

export const transactionDtoSchema = z.object({
  id: z.number().int(),
  saving_id: z.number().int(),
  package: z.object({ code: z.string(), name: z.string() }),
  amount: apiNumber,
  paid_at: apiDate,
  note: z.string().nullable(),
});
export type TransactionDto = z.infer<typeof transactionDtoSchema>;

/** GET /transactions → data */
export const transactionListDtoSchema = z.object({
  total_amount: apiNumber,
  transactions: z.array(transactionDtoSchema),
});
export type TransactionListDto = z.infer<typeof transactionListDtoSchema>;

export type TransactionSortDto = "paid_at" | "-paid_at" | "amount" | "-amount";

export interface TransactionListQueryDto {
  page?: number;
  per_page?: number;
  saving_id?: number;
  month?: string;
  from?: string;
  to?: string;
  sort?: TransactionSortDto;
}
