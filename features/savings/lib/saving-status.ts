import type { Saving, SavingStatus } from "./types";

export type SavingStatusTone = "info" | "warning" | "success" | "neutral";

const SAVING_STATUS: Record<
  SavingStatus,
  { label: string; tone: SavingStatusTone }
> = {
  active: { label: "Berjalan", tone: "info" },
  // Setoran fleksibel: tidak ada label "terlambat" (arahan Direktur 9 Des 2026)
  overdue: { label: "Berjalan", tone: "info" },
  completed: { label: "Lunas", tone: "success" },
  cancelled: { label: "Dibatalkan", tone: "neutral" },
};

/** Label status tabungan (teks diurus frontend sesuai API Contract). */
export function getSavingStatus(status: SavingStatus) {
  return SAVING_STATUS[status];
}

/** Tabungan sudah lunas: berstatus completed atau sisanya sudah nol. */
export function isSavingPaidOff(
  saving: Pick<Saving, "status" | "remainingAmount">,
): boolean {
  return saving.status === "completed" || saving.remainingAmount <= 0;
}

/** Tabungan yang masih berjalan (menahan pembuatan tabungan baru). */
export function isSavingInProgress(status: SavingStatus): boolean {
  return status === "active" || status === "overdue";
}
