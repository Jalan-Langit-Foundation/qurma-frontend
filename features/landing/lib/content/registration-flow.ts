import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { buildWhatsappUrl } from "@/lib/whatsapp/url";
import type { EnrollmentWindow } from "@/features/program";
import { formatTanggal } from "@/lib/format";

interface FlowStep {
  title: string;
  description: string;
}

function buildNote(enrollment: EnrollmentWindow): string | null {
  switch (enrollment.state) {
    case "open":
      return null;
    case "closed":
      return `Pendaftaran tabungan online ditutup sejak ${formatTanggal(enrollment.deadline)}. Tunaikan Qurbanmu dan pertanyaan lainnya tetap dibantu CS QURMA.`;
    case "not_opened":
      return "Pendaftaran akun di website belum dibuka. Seluruh proses dibantu CS QURMA.";
  }
}

export function buildRegistrationFlowContent(enrollment: EnrollmentWindow) {
  return {
    label: "Alur pendaftaran",
    headline: {
      line1: "Daftar lewat CS QURMA,",
      line2: "langkah demi langkah.",
    },
    description:
      "Untuk tahap awal, pendaftaran, instruksi pembayaran, dan informasi saldo dibantu langsung oleh CS QURMA melalui WhatsApp.",
    steps: [
      {
        title: "Pilih cara berqurban",
        description:
          "Tunaikan Qurbanmu dengan bayar penuh, atau Rencanakan Qurbanmu lewat setoran bertahap.",
      },
      {
        title: "Pilih domba",
        description:
          "Standar, Medium, atau Premium sesuai target bobot dan harga paket.",
      },
      {
        title: "Konsultasi CS",
        description:
          "Hubungi CS QURMA via WhatsApp untuk konfirmasi paket dan pendaftaran.",
      },
      {
        title: "Bayar sesuai instruksi",
        description:
          "Pembayaran penuh atau setoran dikirim ke rekening resmi yang diinformasikan CS.",
      },
      {
        title: "Verifikasi & info saldo",
        description:
          "Tim Finance memverifikasi pembayaran, lalu CS menginformasikan saldo atau status melalui WhatsApp.",
      },
      {
        title: "Pelaksanaan & laporan",
        description:
          "Qurban disembelih sesuai syariat, disalurkan, dan dokumentasinya dikirimkan kepadamu.",
      },
    ] satisfies FlowStep[],
    cta: {
      label: "Konsultasi via WhatsApp",
      href: buildWhatsappUrl(WHATSAPP_MESSAGES.consultation),
    },
    note: buildNote(enrollment),
  } as const;
}
