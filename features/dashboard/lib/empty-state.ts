import { PROGRAM } from "@/config/program";
import type { EnrollmentWindow } from "@/features/program";
import { formatTanggal } from "@/lib/format";

export interface EmptyStateStep {
  title: string;
  text: string;
}

export function buildEmptyStateSteps(
  enrollmentOpen: boolean,
): EmptyStateStep[] {
  return [
    {
      title: "Pilih paket",
      text: "Tentukan bobot domba sesuai target tabungan Anda.",
    },
    {
      title: enrollmentOpen ? "Atur setoran" : "Daftar lewat CS QURMA",
      text: enrollmentOpen
        ? "Pilih bulan mulai; setoran bulanan dihitung otomatis."
        : "CS QURMA mendaftarkan tabungan dan jadwal setoran Anda.",
    },
    {
      title: "Pantau di sini",
      text: "Progres, jadwal, dan persiapan domba tampil di dashboard ini.",
    },
  ];
}

export function buildEmptyStateIntro(enrollment: EnrollmentWindow): string {
  switch (enrollment.state) {
    case "open":
      return `Mulai menabung sekarang agar qurban ${PROGRAM.hijriLabel} terasa ringan.`;
    case "closed":
      return `Pendaftaran Tabungan Qurban sudah ditutup pada ${formatTanggal(enrollment.deadline)}. Hubungi CS QURMA bila ada pertanyaan.`;
    case "not_opened":
      return "Pendaftaran tabungan saat ini dibantu langsung oleh CS QURMA. Setelah didaftarkan, progres tabungan akan tampil di sini.";
  }
}
