import { env } from "./env";
import { SITE_CONFIG } from "./site";

export const CS_CONTACT = {
  salutation: "Teh Ayu",
} as const;

const GREETING = `Assalamu'alaikum ${CS_CONTACT.salutation},`;
const PROGRAM_NAME = SITE_CONFIG.programName;
const SAVING_PROGRAM = SITE_CONFIG.programFullName;
const THANKS = "Terima kasih.";

export interface SavingPlanMessageDetails {
  packageName: string;
  target: string;
  depositCount?: number;
  depositAmount?: string;
  lastAmount?: string;
}

export interface FullPaymentMessageDetails {
  packageName: string;
  weight: string;
  price: string;
}

export interface DepositSubmissionMessageDetails {
  kind: "initial" | "topup";
  name: string;
  participantCode: string | null;
  submissionCode: string;
  packageName: string | null;
  mudhohiName: string | null;
  methodLabel: string;
  amount: string;
}

export interface UpgradeMessageDetails {
  fromPackage: string;
  toPackage: string;
  additionalAmount: string;
}

export interface MemberMessageDetails {
  name: string;
  email: string;
  participantCode?: string | null;
  saving?: { id: number; packageName: string; mudhohiName?: string | null };
}

export function toMemberMessageDetails(
  user: { name: string; email: string; participantCode?: string | null },
  saving?: {
    id: number;
    packageName: string;
    mudhohiName?: string | null;
  } | null,
): MemberMessageDetails {
  return {
    name: user.name,
    email: user.email,
    participantCode: user.participantCode ?? null,
    ...(saving
      ? {
          saving: {
            id: saving.id,
            packageName: saving.packageName,
            mudhohiName: saving.mudhohiName ?? null,
          },
        }
      : {}),
  };
}

function memberIdentity({
  name,
  email,
  participantCode,
  saving,
}: MemberMessageDetails) {
  const lines = [`Nama: ${name}`];
  if (participantCode) lines.push(`ID Peserta: ${participantCode}`);
  lines.push(`Email akun: ${email}`);
  if (saving) {
    lines.push(`Paket: ${saving.packageName} (ID tabungan #${saving.id})`);
    if (saving.mudhohiName)
      lines.push(`Atas nama (mudhohi): ${saving.mudhohiName}`);
  }
  return lines;
}

function formatDepositSchedule(
  depositCount: number,
  depositAmount: string,
  lastAmount: string,
): string {
  if (depositCount === 1) return `1 kali setoran ${depositAmount}`;
  const schedule =
    depositAmount === lastAmount
      ? `${depositCount} × ${depositAmount}`
      : `${depositCount - 1} × ${depositAmount} + ${lastAmount}`;
  return `${depositCount} kali setoran (${schedule})`;
}

export const WHATSAPP_MESSAGES = {
  general: `${GREETING} saya ingin bertanya seputar ${PROGRAM_NAME}. Boleh dibantu?`,
  consultation: `${GREETING} saya ingin menunaikan qurban melalui ${PROGRAM_NAME}. Boleh minta informasi paket dan cara pendaftarannya?`,
  sedekahConsultation: `${GREETING} saya ingin konsultasi sebelum mendaftar ${SAVING_PROGRAM}, terutama soal ketentuan pengalihan saldo yang belum lunas menjadi Sedekah Daging Qurban. Boleh dibantu?`,
  forgotPassword: `${GREETING} saya lupa kata sandi akun ${SAVING_PROGRAM} saya. Boleh dibantu untuk mengatur ulang?`,

  depositConfirmation: (details: MemberMessageDetails) =>
    [
      `${GREETING} saya ingin mengonfirmasi setoran ${SAVING_PROGRAM}.`,
      "",
      ...memberIdentity(details),
      "Nominal setoran: ",
      "Tanggal setoran: ",
      "",
      `Bukti setorannya saya lampirkan ya. ${THANKS}`,
    ].join("\n"),

  /** Dibuka SETELAH pengajuan & bukti tersimpan, agar CS bisa melacak ID Transaksi */
  depositSubmissionConfirmation: (details: DepositSubmissionMessageDetails) =>
    [
      details.kind === "initial"
        ? `${GREETING} saya sudah mengirim setoran awal ${SAVING_PROGRAM} dan bukti transaksinya lewat website.`
        : `${GREETING} saya sudah menambah setoran ${SAVING_PROGRAM} dan mengunggah bukti transaksinya lewat dashboard.`,
      "",
      `Nama: ${details.name}`,
      ...(details.participantCode
        ? [`ID Peserta: ${details.participantCode}`]
        : []),
      `ID Transaksi: ${details.submissionCode}`,
      ...(details.packageName ? [`Paket: ${details.packageName}`] : []),
      ...(details.mudhohiName
        ? [`Atas nama (mudhohi): ${details.mudhohiName}`]
        : []),
      `Metode: ${details.methodLabel}`,
      `Nominal: ${details.amount}`,
      "",
      `Mohon dibantu verifikasinya. ${THANKS}`,
    ].join("\n"),

  /** Peserta menanggapi pengajuan berstatus Perlu Klarifikasi */
  paymentClarification: (submissionCode: string) =>
    [
      `${GREETING} pengajuan pembayaran ${SAVING_PROGRAM} saya berstatus Perlu Klarifikasi.`,
      "",
      `ID Transaksi: ${submissionCode}`,
      "",
      `Mohon info apa yang perlu saya lengkapi. ${THANKS}`,
    ].join("\n"),

  profileChange: (details: MemberMessageDetails) =>
    [
      `${GREETING} saya ingin mengubah data akun ${SAVING_PROGRAM} saya.`,
      "",
      ...memberIdentity(details),
      "",
      "Data yang ingin diubah: ",
      "Data baru: ",
      "",
      THANKS,
    ].join("\n"),

  memberQuestion: (details: MemberMessageDetails) =>
    [
      `${GREETING} saya peserta ${SAVING_PROGRAM} dan ingin bertanya.`,
      "",
      ...memberIdentity(details),
      "",
      "Pertanyaan: ",
    ].join("\n"),

  upgradeRequest: (
    details: MemberMessageDetails,
    { fromPackage, toPackage, additionalAmount }: UpgradeMessageDetails,
  ) =>
    [
      `${GREETING} saya ingin pindah ke paket yang lebih tinggi di ${SAVING_PROGRAM}.`,
      "",
      ...memberIdentity(details),
      `Paket sekarang: ${fromPackage}`,
      `Paket tujuan: ${toPackage} (tambahan ${additionalAmount})`,
      "",
      `Boleh dibantu hitung ulang setoran saya? ${THANKS}`,
    ].join("\n"),

  fullPayment: ({ packageName, weight, price }: FullPaymentMessageDetails) =>
    [
      `${GREETING} saya ingin menunaikan qurban melalui ${PROGRAM_NAME} dengan pembayaran penuh.`,
      "",
      `Pilihan domba: ${packageName}`,
      `Target bobot: ${weight}`,
      `Harga paket: ${price}`,
      "",
      `Boleh minta informasi ketersediaan domba dan cara pembayarannya? ${THANKS}`,
    ].join("\n"),

  savingPlan: ({
    packageName,
    target,
    depositCount,
    depositAmount,
    lastAmount,
  }: SavingPlanMessageDetails) => {
    const hasPlan = Boolean(depositCount && depositAmount && lastAmount);
    const lines = [
      `${GREETING} saya ingin merencanakan qurban melalui ${SAVING_PROGRAM}.`,
      "",
      hasPlan ? "Hasil simulasi saya:" : "Paket pilihan saya:",
      `Paket: ${packageName}`,
      `Harga paket: ${target}`,
    ];
    if (depositCount && depositAmount && lastAmount) {
      lines.push(
        `Rencana setoran: ${formatDepositSchedule(depositCount, depositAmount, lastAmount)}`,
      );
    }
    lines.push("", `Boleh minta informasi cara pendaftarannya? ${THANKS}`);
    return lines.join("\n");
  },
} as const;

export function buildWhatsappUrl(message?: string): string {
  const base = `https://wa.me/${env.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
