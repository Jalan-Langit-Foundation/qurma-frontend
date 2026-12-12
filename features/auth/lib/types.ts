export type UserRole = "user" | "admin";

export const ACCOUNT_STATUSES = [
  "unpaid",
  "pending_verification",
  "needs_clarification",
  "verified",
  "active",
] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  participantCode: string | null;
  accountStatus: AccountStatus | null;
}

export interface AuthActionError {
  ok: false;
  message: string;
  fieldErrors?: Record<string, string>;
  retryAfterSeconds?: number;
}
