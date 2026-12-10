import { ApiError } from "@/lib/api/api-error";
import {
  parseRupiahInput,
  type DepositField,
  type DepositInput,
} from "./deposit-input";

/** Hasil server action setoran (setoran awal & Tambah Setoran). */
export type DepositActionResult =
  | {
      ok: true;
      /** ID Transaksi yang disimpan backend */
      submissionCode: string;
      /** Pesan WhatsApp berisi ID Peserta & ID Transaksi */
      whatsappUrl: string;
    }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<DepositField, string>>;
    };

export type DepositAction = (
  formData: FormData,
) => Promise<DepositActionResult>;

/** Baca isian form multipart menjadi input yang siap divalidasi. */
export function readDepositFormData(formData: FormData): DepositInput {
  const proof = formData.get("proof");
  return {
    method: String(formData.get("method") ?? ""),
    amount: parseRupiahInput(String(formData.get("amount") ?? "")),
    proof: proof instanceof File ? proof : null,
  };
}

/** Error per field dari backend (422) untuk ditampilkan di form. */
export function depositFieldErrors(
  error: unknown,
): Partial<Record<DepositField, string>> | undefined {
  if (!(error instanceof ApiError)) return undefined;
  const picked: Partial<Record<DepositField, string>> = {};
  for (const field of ["method", "amount", "proof"] as const) {
    const message = error.fieldErrors[field];
    if (message) picked[field] = message;
  }
  return Object.keys(picked).length > 0 ? picked : undefined;
}
