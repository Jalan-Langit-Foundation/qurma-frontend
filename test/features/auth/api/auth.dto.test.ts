import { describe, expect, it } from "vitest";
import {
  authDataDtoSchema,
  userResponseDtoSchema,
} from "@/features/auth/api/auth.dto";

const user = {
  id: 1,
  name: "Budi Santoso",
  email: "budi@mail.com",
  phone: "081234567890",
  role: "user",
};

describe("auth DTO", () => {
  it("menerima respons login/daftar sesuai kontrak", () => {
    expect(authDataDtoSchema.safeParse({ token: "1|abc", user }).success).toBe(
      true,
    );
  });

  it("menolak token kosong dan role yang tidak dikenal", () => {
    expect(authDataDtoSchema.safeParse({ token: "", user }).success).toBe(
      false,
    );
    expect(
      userResponseDtoSchema.safeParse({ user: { ...user, role: "superadmin" } })
        .success,
    ).toBe(false);
  });

  it("menolak user tanpa field wajib", () => {
    const withoutPhone = { ...user, phone: undefined };
    expect(
      userResponseDtoSchema.safeParse({ user: withoutPhone }).success,
    ).toBe(false);
  });
});
