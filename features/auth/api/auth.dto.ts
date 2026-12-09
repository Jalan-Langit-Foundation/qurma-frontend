import { z } from "zod";
import { ACCOUNT_STATUSES } from "../lib/types";

/** User dari backend (POST /auth/login, /auth/register, GET /auth/me). */
export const userDtoSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  role: z.enum(["user", "admin"]),
  participant_code: z.string().nullish(),
  account_status: z.enum(ACCOUNT_STATUSES).nullish(),
});
export type UserDto = z.infer<typeof userDtoSchema>;

export const userResponseDtoSchema = z.object({ user: userDtoSchema });

export const authDataDtoSchema = z.object({
  token: z.string().min(1),
  user: userDtoSchema,
});

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface RegisterRequestDto {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
  terms_version: string;
  terms_accepted_at: string;
  sedekah_transfer_consent: boolean;
}
