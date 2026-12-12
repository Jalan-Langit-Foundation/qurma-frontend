import {
  PAYMENT_METHODS,
  PROOF_UPLOAD,
  type PaymentMethod,
} from "@/config/payment";
import { SAVINGS_PROGRAM } from "@/features/savings";
import { formatRupiah } from "@/lib/format";

/** id kolom nominal; dipakai panel QRIS untuk kembali ke form */
export const AMOUNT_INPUT_ID = "deposit-amount";

export interface DepositInput {
  method: string;
  amount: number;
  proof: File | null;
}

export interface ValidDepositInput {
  method: PaymentMethod;
  amount: number;
  proof: File;
}

export type DepositField = "method" | "amount" | "proof";

export type DepositValidation =
  | { ok: true; data: ValidDepositInput }
  | { ok: false; fieldErrors: Partial<Record<DepositField, string>> };

function isPaymentMethod(value: unknown): value is PaymentMethod {
  return PAYMENT_METHODS.includes(value as PaymentMethod);
}

/** Minimum per setoran, kecuali sisa harga paket lebih kecil (pelunasan). */
export function minDepositAmount(remaining: number): number {
  return Math.min(SAVINGS_PROGRAM.minDepositAmount, Math.max(remaining, 0));
}

/** Nominal setoran maksimal 10 digit (Rp9.999.999.999) */
const AMOUNT_MAX_DIGITS = 10;

/**
 * "Rp1.250.000" / "1250000" / "1.250.000,00" → 1250000.
 * Desimal di belakang koma (1–2 digit) dibuang, selain angka diabaikan.
 */
export function parseRupiahInput(value: string): number {
  const withoutDecimals = value.trim().replace(/,\d{0,2}$/, "");
  const digits = withoutDecimals.replace(/\D/g, "").slice(0, AMOUNT_MAX_DIGITS);
  return digits ? Number(digits) : 0;
}

/** Dipakai di form (klien) & server action, agar aturannya satu. */
export function validateDepositInput(
  input: DepositInput,
  remaining: number,
): DepositValidation {
  const fieldErrors: Partial<Record<DepositField, string>> = {};
  const min = minDepositAmount(remaining);

  if (!isPaymentMethod(input.method)) {
    fieldErrors.method = "Pilih metode pembayaran.";
  }

  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    fieldErrors.amount = "Isi nominal setoran.";
  } else if (input.amount < min) {
    fieldErrors.amount = `Setoran minimal ${formatRupiah(min)}.`;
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
