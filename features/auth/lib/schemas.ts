import { z } from "zod";
import {
  mudhohiFieldsSchema,
  refineMudhohiName,
  SAVINGS_PROGRAM,
} from "@/features/savings";
import {
  emailSchema,
  nameSchema,
  newPasswordSchema,
  passwordConfirmationSchema,
  passwordSchema,
  phoneSchema,
} from "@/lib/validation";

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema("Kata sandi wajib diisi"),
  remember: z.boolean(),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: newPasswordSchema,
    password_confirmation: passwordConfirmationSchema,
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Konfirmasi kata sandi tidak cocok",
    path: ["password_confirmation"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

/**
 * Langkah 1 pendaftaran: data akun + atas nama siapa qurban dilaksanakan.
 * Persetujuan S&K ada di langkah 2.
 */
export const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    password: newPasswordSchema,
    password_confirmation: passwordConfirmationSchema,
    ...mudhohiFieldsSchema.shape,
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.password_confirmation) {
      ctx.addIssue({
        code: "custom",
        message: "Konfirmasi kata sandi tidak cocok",
        path: ["password_confirmation"],
      });
    }
    refineMudhohiName(data, ctx);
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

/** Field langkah 1; galat backend untuk field ini dikembalikan ke form awal. */
export const REGISTER_FIELDS = [
  "name",
  "email",
  "phone",
  "password",
  "password_confirmation",
] as const satisfies readonly (keyof RegisterFormData)[];

/**
 * Langkah 2: dua persetujuan terpisah dan tidak boleh tercentang otomatis.
 * Disimpan bersama versi S&K dan waktu persetujuan.
 */
export const registerConsentSchema = z.object({
  termsVersion: z.string().min(1),
  acceptedAt: z.iso.datetime(),
  terms: z.literal(true, "Anda wajib menyetujui Syarat & Ketentuan"),
  sedekahTransfer: z.literal(
    true,
    "Persetujuan pengalihan saldo wajib untuk Tabungan Qurban online",
  ),
});

export type RegisterConsent = z.infer<typeof registerConsentSchema>;

const [MIN_DEPOSIT_COUNT, ...restCounts] = SAVINGS_PROGRAM.depositCountOptions;
const MAX_DEPOSIT_COUNT = restCounts.at(-1) ?? MIN_DEPOSIT_COUNT;

/** Langkah 3: konfirmasi akhir (data akun + persetujuan + pilihan paket). */
export const registerOrderSchema = z.object({
  account: registerSchema,
  consent: registerConsentSchema,
  packageId: z.string().min(1),
  depositCount: z.number().int().min(MIN_DEPOSIT_COUNT).max(MAX_DEPOSIT_COUNT),
});

export type RegisterOrder = z.infer<typeof registerOrderSchema>;
