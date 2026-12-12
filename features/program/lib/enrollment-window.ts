import { formatTanggal } from "@/lib/format";
import type { EnrollmentStatus } from "./types";

export type EnrollmentWindow =
  | { state: "open" }
  | { state: "not_opened" }
  | { state: "closed"; deadline: string };

export function resolveEnrollmentWindow(
  enabled: boolean,
  status: EnrollmentStatus | null,
): EnrollmentWindow {
  if (!enabled) return { state: "not_opened" };
  if (status && !status.open) {
    return { state: "closed", deadline: status.deadline };
  }
  return { state: "open" };
}

export function enrollmentClosedMessage(
  window: EnrollmentWindow,
): string | null {
  switch (window.state) {
    case "open":
      return null;
    case "closed":
      return `Pendaftaran Tabungan Qurban sudah ditutup (batas pendaftaran: ${formatTanggal(window.deadline)}).`;
    case "not_opened":
      return "Pendaftaran tabungan online belum dibuka. Silakan hubungi CS QURMA melalui WhatsApp.";
  }
}
