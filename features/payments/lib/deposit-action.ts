import { ApiError } from "@/lib/api/api-error";
import {
  parseRupiahInput,
  validateDepositInput,
  type DepositField,
  type DepositInput,
  type DepositValidation,
} from "./deposit-input";
import { hasValidProofSignature } from "./proof-signature";

export const PROOF_CONTENT_ERROR =
  "File bukti tidak terbaca sebagai gambar atau PDF. Unggah ulang foto atau tangkapan layar aslinya.";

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
function readDepositFormData(formData: FormData): DepositInput {
  const proof = formData.get("proof");
  return {
    method: String(formData.get("method") ?? ""),
    amount: parseRupiahInput(String(formData.get("amount") ?? "")),
    proof: proof instanceof File ? proof : null,
  };
}

/**
 * Validasi lengkap di server action: aturan form yang sama dengan klien,
 * ditambah cek isi file (magic bytes) sebelum diteruskan ke backend.
 */
export async function validateDepositSubmission(
  formData: FormData,
  remaining: number,
): Promise<DepositValidation> {
  const validation = validateDepositInput(
    readDepositFormData(formData),
    remaining,
  );
  if (!validation.ok) return validation;
  if (!(await hasValidProofSignature(validation.data.proof))) {
    return { ok: false, fieldErrors: { proof: PROOF_CONTENT_ERROR } };
  }
  return validation;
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
