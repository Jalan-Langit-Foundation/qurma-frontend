import { ROUTES } from "@/config/navigation";

export const PAYMENT_HISTORY = {
  anchor: "riwayat-pembayaran",
  title: "Riwayat Pembayaran",
  description:
    "Bukti pembayaran yang Anda ajukan beserta statusnya. Hanya yang Terverifikasi masuk saldo.",
  href: `${ROUTES.dashboard}#riwayat-pembayaran`,
} as const;

export const DEPOSIT_HISTORY = {
  anchor: "riwayat-setoran",
  title: "Riwayat Setoran",
  description:
    "Dana yang sudah diverifikasi Finance dan masuk saldo. Pengajuan yang masih diperiksa ada di Riwayat Pembayaran.",
  href: `${ROUTES.savingSchedule}#riwayat-setoran`,
} as const;
