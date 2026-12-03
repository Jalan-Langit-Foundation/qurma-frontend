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

export async function logoutRequest(token: string): Promise<void> {
  try {
    await backendRequest<null>("/auth/logout", { method: "POST", token });
  } catch {}
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const data = await authedRequest<unknown>("/auth/me");
  const { user } = parseResponse(userResponseDtoSchema, data, "GET /auth/me");
  return toAuthUser(user);
}
