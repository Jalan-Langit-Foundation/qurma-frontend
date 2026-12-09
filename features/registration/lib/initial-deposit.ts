import {
  PAYMENT_METHODS,
  PROOF_UPLOAD,
  type PaymentMethod,
} from "@/config/payment";
import { SAVINGS_PROGRAM } from "@/features/savings";
import { formatRupiah } from "@/lib/format";

/** id kolom nominal; dipakai panel QRIS untuk kembali ke form */
export const AMOUNT_INPUT_ID = "initial-deposit-amount";

export interface InitialDepositInput {
  method: string;
  amount: number;
  proof: File | null;
}

export interface ValidInitialDeposit {
  method: PaymentMethod;
  amount: number;
  proof: File;
}

export type InitialDepositField = "method" | "amount" | "proof";

export type InitialDepositValidation =
  | { ok: true; data: ValidInitialDeposit }
  | { ok: false; fieldErrors: Partial<Record<InitialDepositField, string>> };

function isPaymentMethod(value: unknown): value is PaymentMethod {
  return PAYMENT_METHODS.includes(value as PaymentMethod);
}

/** Minimum setoran awal: minimum setoran, kecuali sisa harga paket lebih kecil. */
export function minInitialDeposit(remaining: number): number {
  return Math.min(SAVINGS_PROGRAM.minDepositAmount, Math.max(remaining, 0));
}

/** "Rp1.250.000" / "1250000" → 1250000; selain angka diabaikan. */
export function parseRupiahInput(value: string): number {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

/** Dipakai di form (klien) & server action, agar aturannya satu. */
export function validateInitialDeposit(
  input: InitialDepositInput,
  remaining: number,
): InitialDepositValidation {
  const fieldErrors: Partial<Record<InitialDepositField, string>> = {};
  const min = minInitialDeposit(remaining);

  if (!isPaymentMethod(input.method)) {
    fieldErrors.method = "Pilih metode pembayaran.";
  }

  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    fieldErrors.amount = "Isi nominal setoran awal.";
  } else if (input.amount < min) {
    fieldErrors.amount = `Setoran awal minimal ${formatRupiah(min)}.`;
  } else if (input.amount > remaining) {
    fieldErrors.amount = `Nominal melebihi sisa harga paket (${formatRupiah(remaining)}).`;
  }

  const proof = input.proof;
  if (!proof || proof.size === 0) {
    fieldErrors.proof = "Unggah bukti transaksi.";
  } else if (
    !(PROOF_UPLOAD.mimeTypes as readonly string[]).includes(proof.type)
  ) {
    fieldErrors.proof = `Format bukti harus ${PROOF_UPLOAD.formatLabel}.`;
  } else if (proof.size > PROOF_UPLOAD.maxBytes) {
    fieldErrors.proof = `Ukuran bukti maksimal ${PROOF_UPLOAD.maxLabel}.`;
  }

  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  return {
    ok: true,
    data: {
      method: input.method as PaymentMethod,
      amount: input.amount,
      proof: proof as File,
    },
  };
}
