import {
  formatWeightRange,
  getPackageById,
  type PackageId,
  type QurbanPackage,
} from "@/features/packages";
import type { DepositRecord, Saving } from "@/features/savings";
import { formatTanggal } from "@/lib/format";

export interface PackageView {
  /** Untuk foto contoh domba; null bila paket tidak dikenali */
  packageId: PackageId | null;
  name: string;
  /** Nama mudhohi; null bila backend belum mengirim */
  mudhohiName: string | null;
  weightLabel: string | null;
  idLabel: string;
  /** ID Peserta QURMA (diutamakan); null bila backend belum mengirim */
  participantCode: string | null;
  target: number;
  collected: number;
  remaining: number;
  deposits:
    | {
        id: number;
        /** ID Transaksi; null untuk setoran lama tanpa kode */
        code: string | null;
        dateLabel: string;
        amount: number;
      }[]
    | null;
}

/** "#0001": ID tabungan sebagai nomor kartu. */
export function formatSavingId(id: number): string {
  return `#${String(id).padStart(4, "0")}`;
}

/** Kartu "Paket Saya" (Ringkasan & halaman Paket). */
export function buildPackageView(
  saving: Saving,
  packages: readonly QurbanPackage[],
  deposits: readonly DepositRecord[] | null,
  participantCode: string | null = null,
): PackageView {
  const pkg = saving.packageId
    ? getPackageById(packages, saving.packageId)
    : undefined;

  return {
    packageId: pkg?.id ?? null,
    name: saving.packageName,
    mudhohiName: saving.mudhohiName,
    weightLabel: pkg ? `Target bobot ${formatWeightRange(pkg)}` : null,
    idLabel: formatSavingId(saving.id),
    participantCode,
    target: saving.targetAmount,
    collected: saving.totalPaid,
    remaining: saving.remainingAmount,
    deposits:
      deposits?.map((deposit) => ({
        id: deposit.id,
        code: deposit.code,
        dateLabel: formatTanggal(deposit.paidAt),
        amount: deposit.amount,
      })) ?? null,
  };
}
