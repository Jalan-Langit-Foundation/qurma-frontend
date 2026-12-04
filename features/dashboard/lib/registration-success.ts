import {
  formatDepositSchedule,
  toMemberMessageDetails,
  WHATSAPP_MESSAGES,
} from "@/config/contact";
import { formatYearMonth, type Saving } from "@/features/savings";
import { formatParticipantId, formatRupiah } from "@/lib/format";
import type { DashboardMember } from "./dashboard-cta";

export interface RegistrationSuccessView {
  participantId: string;
  summary: { label: string; value: string }[];
  steps: string[];
  /** Pesan WhatsApp konfirmasi setoran, sudah berisi ID peserta */
  depositMessage: string;
}

type SuccessSaving = Pick<
  Saving,
  | "id"
  | "code"
  | "packageName"
  | "targetAmount"
  | "tenorMonths"
  | "monthlyAmount"
  | "lastInstallmentAmount"
  | "startMonth"
>;

/** Isi halaman Pendaftaran Berhasil (setelah "Konfirmasi & Buat Akun"). */
export function buildRegistrationSuccessView(
  saving: SuccessSaving,
  member: DashboardMember,
): RegistrationSuccessView {
  const participantId = formatParticipantId(saving.code, saving.id);

  return {
    participantId,
    summary: [
      { label: "Nama", value: member.name },
      { label: "Paket", value: saving.packageName },
      { label: "Target tabungan", value: formatRupiah(saving.targetAmount) },
      {
        label: "Rencana setoran",
        value: formatDepositSchedule(
          saving.tenorMonths,
          formatRupiah(saving.monthlyAmount),
          formatRupiah(saving.lastInstallmentAmount),
        ),
      },
      { label: "Mulai menabung", value: formatYearMonth(saving.startMonth) },
    ],
    steps: [
      "Setor ke rekening atau QRIS resmi yang diberikan CS QURMA.",
      `Tulis ID Peserta ${participantId} di berita transfer.`,
      "Kirim bukti setoran ke CS QURMA melalui WhatsApp.",
      "Saldo tercatat setelah diverifikasi tim Finance dan tampil di dashboard.",
    ],
    depositMessage: WHATSAPP_MESSAGES.depositConfirmation(
      toMemberMessageDetails(member, saving),
    ),
  };
}
