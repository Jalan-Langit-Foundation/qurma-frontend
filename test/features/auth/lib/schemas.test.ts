import { describe, expect, it } from "vitest";
import {
  loginSchema,
  registerConsentSchema,
  registerOrderSchema,
  registerSchema,
} from "@/features/auth/lib/schemas";
import { zodFieldErrors } from "@/lib/validation";

const validRegister = {
  name: " Budi Santoso ",
  email: "budi@mail.com",
  phone: "081234567890",
  password: "rahasia123",
  password_confirmation: "rahasia123",
  qurban_for: "self",
  mudhohi_name: "",
} as const;

const validConsent = {
  termsVersion: "2026-12-02",
  acceptedAt: "2026-12-02T15:10:00.000Z",
  terms: true,
  sedekahTransfer: true,
};

describe("registerSchema", () => {
  it("menerima data valid dan merapikan spasi", () => {
    const result = registerSchema.safeParse(validRegister);
    expect(result.success).toBe(true);
    expect(result.data?.name).toBe("Budi Santoso");
  });

  it.each([
    "081234567",
    "6281234567890123",
    "628123456789012",
    "0712345678",
    "08-1234-5678",
    "62212345678",
  ])("menolak nomor WhatsApp %s (bukan nomor HP Indonesia)", (phone) => {
    expect(registerSchema.safeParse({ ...validRegister, phone }).success).toBe(
      false,
    );
  });

  it.each(["0812345678", "62812345678901"])("menerima nomor %s", (phone) => {
    expect(registerSchema.safeParse({ ...validRegister, phone }).success).toBe(
      true,
    );
  });

  it("konfirmasi kata sandi berbeda → error di field konfirmasi", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      password_confirmation: "lain12345",
    });
    expect(result.success).toBe(false);
    expect(zodFieldErrors(result.error!)).toEqual({
      password_confirmation: "Konfirmasi kata sandi tidak cocok",
    });
  });
});

describe("loginSchema", () => {
  it("email kosong & format salah", () => {
    const empty = loginSchema.safeParse({
      email: "",
      password: "x",
      remember: false,
    });
    expect(zodFieldErrors(empty.error!).email).toBe("Alamat email wajib diisi");

    const invalid = loginSchema.safeParse({
      email: "budi",
      password: "x",
      remember: false,
    });
    expect(zodFieldErrors(invalid.error!).email).toBe(
      "Format alamat email tidak valid",
    );
  });
});

describe("persetujuan langkah 2", () => {
  it("dua persetujuan wajib, tidak bisa salah satu saja", () => {
    expect(registerConsentSchema.safeParse(validConsent).success).toBe(true);
    expect(
      registerConsentSchema.safeParse({ ...validConsent, terms: false })
        .success,
    ).toBe(false);
    const noTransfer = registerConsentSchema.safeParse({
      ...validConsent,
      sedekahTransfer: false,
    });
    expect(noTransfer.success).toBe(false);
    expect(zodFieldErrors(noTransfer.error!).sedekahTransfer).toMatch(
      /pengalihan saldo/,
    );
  });

  it("waktu persetujuan harus ISO", () => {
    expect(
      registerConsentSchema.safeParse({
        ...validConsent,
        acceptedAt: "kemarin",
      }).success,
    ).toBe(false);
  });
});

describe("konfirmasi akhir (Rekap Order)", () => {
  const order = {
    account: validRegister,
    consent: validConsent,
    packageId: "medium",
    depositCount: 6,
  };

  it("menerima rencana 2–6 kali setoran", () => {
    expect(registerOrderSchema.safeParse(order).success).toBe(true);
    expect(
      registerOrderSchema.safeParse({ ...order, depositCount: 2 }).success,
    ).toBe(true);
  });

  it.each([1, 7, 2.5])("menolak jumlah setoran %s", (depositCount) => {
    expect(
      registerOrderSchema.safeParse({ ...order, depositCount }).success,
    ).toBe(false);
  });
});

describe("registerSchema: atas nama qurban", () => {
  it("atas nama sendiri tidak wajib mengisi nama mudhohi", () => {
    expect(registerSchema.safeParse(validRegister).success).toBe(true);
  });

  it("atas nama orang lain wajib mengisi nama mudhohi", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      qurban_for: "other",
      mudhohi_name: "",
    });
    expect(result.success).toBe(false);
    expect(zodFieldErrors(result.error!)).toMatchObject({
      mudhohi_name: "Nama mudhohi wajib diisi",
    });
    expect(
      registerSchema.safeParse({
        ...validRegister,
        qurban_for: "other",
        mudhohi_name: "Siti Aminah",
      }).success,
    ).toBe(true);
  });
});
