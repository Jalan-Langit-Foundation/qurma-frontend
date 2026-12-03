import "server-only";
import { authedRequestWithMeta } from "@/lib/api/authed-request";
import { paginationMetaDtoSchema } from "@/lib/api/pagination";
import { parseResponse } from "@/lib/api/response-schema";
import type { TransactionListQuery, TransactionPage } from "../lib/types";
import { transactionListDtoSchema } from "./transactions.dto";
import {
  toTransactionListQuery,
  toTransactionPage,
} from "./transactions.mapper";

const ENDPOINT = "GET /transactions";

export async function getTransactions(
  query: TransactionListQuery = {},
): Promise<TransactionPage> {
  const { data, meta } = await authedRequestWithMeta<unknown>("/transactions", {
    query: { ...toTransactionListQuery(query) },
  });
  return toTransactionPage(
    parseResponse(transactionListDtoSchema, data, ENDPOINT),

    meta === null
      ? null
      : parseResponse(paginationMetaDtoSchema, meta, ENDPOINT),
  );
}
