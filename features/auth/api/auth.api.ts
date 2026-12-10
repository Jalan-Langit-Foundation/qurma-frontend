import "server-only";
import { authedRequest } from "@/lib/api/authed-request";
import { backendRequest } from "@/lib/api/backend-client";
import { parseResponse } from "@/lib/api/response-schema";
import type { AuthUser } from "../lib/types";
import {
  authDataDtoSchema,
  userResponseDtoSchema,
  type LoginRequestDto,
  type RegisterRequestDto,
  type ResetPasswordRequestDto,
} from "./auth.dto";
import { toAuthUser } from "./auth.mapper";

export interface AuthSession {
  token: string;
  user: AuthUser;
}

function toSession(data: unknown, endpoint: string): AuthSession {
  const dto = parseResponse(authDataDtoSchema, data, endpoint);
  return { token: dto.token, user: toAuthUser(dto.user) };
}

export async function loginRequest(
  input: LoginRequestDto,
): Promise<AuthSession> {
  const data = await backendRequest<unknown>("/auth/login", {
    method: "POST",
    body: input,
  });
  return toSession(data, "POST /auth/login");
}

export async function registerRequest(
  input: RegisterRequestDto,
): Promise<AuthSession> {
  const data = await backendRequest<unknown>("/auth/register", {
    method: "POST",
    body: input,
  });
  return toSession(data, "POST /auth/register");
}

/** Kirim tautan reset ke email. Backend selalu menjawab sama (email tidak bisa ditebak). */
export async function forgotPasswordRequest(email: string): Promise<void> {
  await backendRequest<null>("/auth/forgot-password", {
    method: "POST",
    body: { email },
  });
}

export async function resetPasswordRequest(
  input: ResetPasswordRequestDto,
): Promise<void> {
  await backendRequest<null>("/auth/reset-password", {
    method: "POST",
    body: input,
  });
}

/** Mencabut token di backend. Gagal pun tidak masalah: cookie tetap dihapus. */
export async function logoutRequest(token: string): Promise<void> {
  try {
    await backendRequest<null>("/auth/logout", { method: "POST", token });
  } catch {
    // Token mungkin sudah tidak berlaku; tidak perlu ditampilkan ke pengguna
  }
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const data = await authedRequest<unknown>("/auth/me");
  const { user } = parseResponse(userResponseDtoSchema, data, "GET /auth/me");
  return toAuthUser(user);
}
