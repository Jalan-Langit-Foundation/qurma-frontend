import "server-only";
import { unstable_rethrow } from "next/navigation";
import { serverEnv } from "@/lib/server/env";
import { ApiError, kindFromStatus } from "./api-error";
import type { ApiBody, FieldErrors } from "./types";
import { parseRetryAfter } from "./retry-after";
import { clientIpHeaders } from "./client-ip";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface BackendRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  token?: string | null;
  query?: Record<string, string | number | undefined | null>;
  timeoutMs?: number;
}

function buildUrl(path: string, query: BackendRequestOptions["query"]): string {
  const url = new URL(
    `${serverEnv.apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`,
  );
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

function firstFieldErrors(errors?: Record<string, string[]>): FieldErrors {
  const result: FieldErrors = {};
  for (const [field, messages] of Object.entries(errors ?? {})) {
    const first = messages[0];
    if (first) result[field] = first;
  }
  return result;
}

async function readJson(response: Response): Promise<unknown> {
  if (response.status === 204) return null;
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

function isApiBody(value: unknown): value is ApiBody<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    "success" in value &&
    typeof (value as { success: unknown }).success === "boolean"
  );
}

async function send(
  path: string,
  { method = "GET", body, token, query, timeoutMs }: BackendRequestOptions,
): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/json" };

  const isFormData = body instanceof FormData;
  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }
  if (token) headers.Authorization = `Bearer ${token}`;
  // Rate limit backend dihitung per IP pengunjung, bukan per server Vercel.
  // Hanya untuk request yang mengubah data (selalu di dalam konteks request).
  if (method !== "GET") Object.assign(headers, await clientIpHeaders());

  try {
    return await fetch(buildUrl(path, query), {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs ?? serverEnv.apiTimeoutMs),
    });
  } catch (error) {
    unstable_rethrow(error);
    const isTimeout =
      error instanceof DOMException &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    console.error(`[backend] ${method} ${path} gagal:`, error);
    throw new ApiError({ kind: isTimeout ? "timeout" : "network", status: 0 });
  }
}

function toApiError(
  response: Response,
  json: unknown,
  method: HttpMethod,
  path: string,
): ApiError {
  const kind = response.ok ? "server" : kindFromStatus(response.status);
  const errorBody = isApiBody(json) && !json.success ? json : undefined;

  if (kind === "server") {
    console.error(
      `[backend] ${method} ${path} → ${response.status}`,
      errorBody?.message ?? "(respons bukan format standar)",
    );
  }

  return new ApiError({
    kind,
    status: response.status,
    message: kind === "server" ? undefined : errorBody?.message,
    fieldErrors: firstFieldErrors(errorBody?.errors),
    retryAfterSeconds:
      kind === "rate_limited"
        ? parseRetryAfter(response.headers.get("retry-after"))
        : null,
  });
}

export async function backendRequest<T>(
  path: string,
  options: BackendRequestOptions = {},
): Promise<T> {
  const method = options.method ?? "GET";
  const response = await send(path, options);
  const json = await readJson(response);

  if (response.ok && isApiBody(json) && json.success) return json.data as T;

  if (response.ok && json === null) return undefined as T;
  throw toApiError(response, json, method, path);
}
