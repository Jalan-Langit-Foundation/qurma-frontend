import type { EnrollmentStatus } from "./types";

export type EnrollmentWindow =
  | { state: "open" }
  | { state: "not_opened" }
  | { state: "closed"; deadline: string };

/** API gagal (status null) → dianggap terbuka; backend tetap menolak bila sudah tutup. */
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
