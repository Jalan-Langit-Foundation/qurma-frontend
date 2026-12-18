import type { AccountStatus } from "@/features/auth";

export const ACCOUNT_STATUS_INFO: Record<
  AccountStatus,
  { label: string; description: string }
> = {
  unpaid: {
    label: "Belum Setor",
    description: "Pendaftaran tersimpan, belum ada pengajuan pembayaran.",
  },
  pending_verification: {
    label: "Menunggu Verifikasi",
    description: "Bukti pembayaran sudah diajukan dan sedang diperiksa.",
  },
  needs_clarification: {
    label: "Perlu Klarifikasi",
    description: "Data atau pembayaran perlu diperiksa kembali.",
  },
  verified: {
    label: "Terverifikasi",
    description: "Finance telah memastikan dana masuk.",
  },
  active: {
    label: "Akun Aktif",
    description: "Anda dapat mengakses dashboard tabungan.",
  },
};

export function isAccountActive(status: AccountStatus | null): boolean {
  return status === null || status === "active";
}

/**
 * Setoran awal bisa (di)kirim saat belum setor (termasuk setelah ditolak)
 * atau diminta klarifikasi. Selama menunggu verifikasi, backend menolak
 * pengajuan baru, jadi peserta diarahkan ke halaman status.
 */
export function canSubmitInitialDeposit(status: AccountStatus | null): boolean {
  return status === "unpaid" || status === "needs_clarification";
}

export type TimelineState = "done" | "current" | "attention" | "upcoming";

export interface StatusTimelineStep {
  status: AccountStatus;
  label: string;
  description: string;
  state: TimelineState;
}

const MAIN_PATH: readonly AccountStatus[] = [
  "unpaid",
  "pending_verification",
  "verified",
  "active",
];

export function buildStatusTimeline(
  status: AccountStatus,
): StatusTimelineStep[] {
  const position =
    status === "needs_clarification" ? 1 : MAIN_PATH.indexOf(status);

  return MAIN_PATH.map((step, index) => {
    const shown =
      index === 1 && status === "needs_clarification"
        ? "needs_clarification"
        : step;
    const state: TimelineState =
      index < position || (status === "active" && index === position)
        ? "done"
        : index === position
          ? status === "needs_clarification"
            ? "attention"
            : "current"
          : "upcoming";
    return { status: shown, ...ACCOUNT_STATUS_INFO[shown], state };
  });
}
