import { ROUTES } from "@/config/navigation";
import { SAVINGS_POLICY } from "@/features/savings";
import { getSafeRedirectPath, withNext } from "./redirect";

export type RegisterStepId = "data" | "persetujuan" | "rekap" | "setoran";

export interface RegisterStep {
  id: RegisterStepId;
  label: string;
  /** Label ringkas untuk layar sempit */
  shortLabel: string;
  href: string;
}

/**
 * Alur daftar 4 langkah: 3 langkah awal (arahan tim, 2 Des 2026) +
 * Konfirmasi Setoran Awal (arahan Direktur, 8 Des 2026). Langkah 4
 * dibuka setelah akun dibuat di Rekap Order.
 */
export const REGISTER_STEPS: readonly RegisterStep[] = [
  {
    id: "data",
    label: "Isi Data",
    shortLabel: "Isi Data",
    href: ROUTES.register,
  },
  {
    id: "persetujuan",
    label: "Baca & Setujui S&K",
    shortLabel: "Setujui S&K",
    href: ROUTES.registerTerms,
  },
  {
    id: "rekap",
    label: "Rekap Order",
    shortLabel: "Rekap Order",
    href: ROUTES.registerReview,
  },
  {
    id: "setoran",
    label: "Setoran Awal",
    shortLabel: "Setoran Awal",
    href: ROUTES.initialDeposit,
  },
];

/** Alamat langkah dengan ?next= ikut dibawa (paket pilihan ada di sana). */
export function registerStepHref(id: RegisterStepId, next: string | null) {
  const step = REGISTER_STEPS.find((candidate) => candidate.id === id);
  return withNext(step?.href ?? ROUTES.register, next);
}

/**
 * Paket yang dipilih sebelum masuk pendaftaran. Tombol "Mulai Tabungan"
 * mengirim ?next=/tabungan/baru?paket=<id>; ?paket= langsung juga diterima.
 */
export function packageIdFromParams(
  paket: string | null,
  next: string | null,
): string | null {
  if (paket) return paket;
  if (!next) return null;
  const safe = getSafeRedirectPath(next, "");
  if (!safe) return null;
  return new URL(safe, "http://qurma.invalid").searchParams.get("paket");
}

/** Teks dua persetujuan di akhir halaman S&K (tidak boleh tercentang otomatis). */
export function buildConsentLabels(deadlineAt: string) {
  return {
    terms:
      "Saya telah membaca seluruh isi dan menyetujui Syarat & Ketentuan Tabungan QURMA. Persetujuan ini berlaku sebagai perjanjian partisipasi saya.",
    sedekahTransfer: `Saya setuju, apabila tabungan belum lunas sampai ${deadlineAt}, saldo terverifikasi dialihkan menjadi ${SAVINGS_POLICY.unpaidTransferProgram}. Saya memahami pengalihan ini bukan qurban satu domba atas nama saya.`,
  } as const;
}
