import { ROUTES } from "@/config/navigation";
import { TERMS_META } from "@/features/legal";
import type { PaymentDeadline } from "@/features/program";
import { SAVINGS_POLICY, SAVINGS_PROGRAM } from "@/features/savings";
import { formatRupiah } from "@/lib/format";

export function buildTermsSummaryContent(paymentDeadline: PaymentDeadline) {
  return {
    label: "Syarat & Ketentuan",
    headline: "Ketentuan penting, secara ringkas.",
    status: TERMS_META.isDraft ? TERMS_META.draftNote : null,
    points: [
      "Website ini sarana informasi dan simulasi. Pembayaran tidak dilakukan di website.",
      `Setoran tabungan fleksibel, minimal ${formatRupiah(SAVINGS_PROGRAM.minDepositAmount)} per setoran.`,
      "Harga paket tetap dan tidak naik hingga Iduladha 2027.",
      `Pelunasan paling lambat ${paymentDeadline.label} pukul ${SAVINGS_POLICY.cutoffTime}.`,
      "Informasi saldo disampaikan CS QURMA melalui WhatsApp setelah pembayaran diverifikasi tim Finance.",
      `Pembatalan yang disetujui: saldo terverifikasi kembali ${SAVINGS_POLICY.refundPercent}% tanpa potongan. Bila belum lunas, saldo dialihkan menjadi ${SAVINGS_POLICY.unpaidTransferProgram} sesuai persetujuan yang dicentang saat pendaftaran.`,
    ],
    link: { label: "Baca Syarat & Ketentuan lengkap", href: ROUTES.terms },
  } as const;
}
