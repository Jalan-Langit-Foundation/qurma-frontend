import { describe, expect, it } from "vitest";
import {
  isResetTokenError,
  readResetLink,
} from "@/features/auth/lib/password-reset";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/features/auth/lib/schemas";

describe("readResetLink", () => {
  it("token & email dari tautan email", () => {
    expect(readResetLink({ token: "abc", email: "budi@mail.com" })).toEqual({
      token: "abc",
      email: "budi@mail.com",
    });
  });

  it("parameter ganda → ambil yang pertama", () => {
    expect(
      readResetLink({ token: ["abc", "x"], email: ["budi@mail.com"] }),
    ).toEqual({ token: "abc", email: "budi@mail.com" });
  });

  it("tidak lengkap → null", () => {
    expect(readResetLink({ token: "abc" })).toBeNull();
    expect(readResetLink({ token: " ", email: "budi@mail.com" })).toBeNull();
    expect(readResetLink({})).toBeNull();
  });
});

describe("isResetTokenError", () => {
  it("galat token/email dari backend = tautan tidak berlaku", () => {
    expect(isResetTokenError({ token: "Tautan kedaluwarsa" })).toBe(true);
    expect(isResetTokenError({ email: "Email tidak valid" })).toBe(true);
    expect(isResetTokenError({ password: "Minimal 8" })).toBe(false);
    expect(isResetTokenError(undefined)).toBe(false);
  });
});

describe("skema lupa & atur ulang kata sandi", () => {
  it("email wajib & valid", () => {
    expect(forgotPasswordSchema.safeParse({ email: "" }).success).toBe(false);
    expect(
      forgotPasswordSchema.safeParse({ email: "budi@mail.com" }).success,
    ).toBe(true);
  });

  it("kata sandi minimal 8 dan konfirmasi harus sama", () => {
    expect(
      resetPasswordSchema.safeParse({
        password: "pendek",
        password_confirmation: "pendek",
      }).success,
    ).toBe(false);

    const mismatch = resetPasswordSchema.safeParse({
      password: "rahasia123",
      password_confirmation: "rahasia124",
    });
    expect(mismatch.success).toBe(false);
    expect(mismatch.error?.issues[0]?.path).toEqual(["password_confirmation"]);

    expect(
      resetPasswordSchema.safeParse({
        password: "rahasia123",
        password_confirmation: "rahasia123",
      }).success,
    ).toBe(true);
  });
});
