import "server-only";
import { authedRequest, nullIfNotFound } from "@/lib/api/authed-request";
import { parseResponse } from "@/lib/api/response-schema";
import type { ShohibulReport, Tracking } from "../lib/types";
import {
  reportResponseDtoSchema,
  trackingResponseDtoSchema,
} from "./fulfillment.dto";
import { toShohibulReport, toTracking } from "./fulfillment.mapper";

/** null = tabungan tidak ada / bukan milik pengguna. */
export async function getTracking(savingId: number): Promise<Tracking | null> {
  const data = await nullIfNotFound(
    authedRequest<unknown>(`/savings/${savingId}/fulfillment`),
  );
  if (!data) return null;
  const { tracking } = parseResponse(
    trackingResponseDtoSchema,
    data,
    "GET /savings/{id}/fulfillment",
  );
  return toTracking(tracking);
}

/** null = laporan belum dipublikasikan (atau tabungan bukan milik pengguna). */
export async function getShohibulReport(
  savingId: number,
): Promise<ShohibulReport | null> {
  const data = await nullIfNotFound(
    authedRequest<unknown>(`/savings/${savingId}/report`),
  );
  if (!data) return null;
  const { report } = parseResponse(
    reportResponseDtoSchema,
    data,
    "GET /savings/{id}/report",
  );
  return toShohibulReport(report);
}
