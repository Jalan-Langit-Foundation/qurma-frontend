import "server-only";
import {
  toAuthUser,
  userResponseDtoSchema,
  type AuthUser,
} from "@/features/auth/server";
import { authedRequest } from "@/lib/api/authed-request";
import { parseResponse } from "@/lib/api/response-schema";
import type {
  ChangePasswordRequestDto,
  UpdateProfileRequestDto,
} from "./account.dto";

export async function updateProfile(
  input: UpdateProfileRequestDto,
): Promise<AuthUser> {
  const data = await authedRequest<unknown>("/user/profile", {
    method: "PUT",
    body: input,
  });
  const { user } = parseResponse(
    userResponseDtoSchema,
    data,
    "PUT /user/profile",
  );
  return toAuthUser(user);
}

export async function changePassword(
  input: ChangePasswordRequestDto,
): Promise<void> {
  await authedRequest<null>("/user/password", { method: "PUT", body: input });
}
