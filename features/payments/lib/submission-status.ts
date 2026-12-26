import type { PaymentSubmission, PaymentSubmissionStatus } from "./types";

export type SubmissionTone = "info" | "warning" | "success" | "neutral";

export const SUBMISSION_STATUS_INFO: Record<
  PaymentSubmissionStatus,
  { label: string; description: string; tone: SubmissionTone }
> = {
  pending: {
    label: "Menunggu Verifikasi",
    description: "Bukti diterima, Finance sedang memeriksa dana masuk.",
    tone: "info",
  },
  needs_clarification: {
    label: "Perlu Klarifikasi",
    description: "Ada data atau bukti yang perlu diperiksa kembali.",
    tone: "warning",
  },
  verified: {
    label: "Terverifikasi",
    description: "Dana masuk dan sudah tercatat di saldo.",
    tone: "success",
  },
  rejected: {
    label: "Tidak Diterima",
    description:
      "Pembayaran tidak dapat dicatat. Lihat alasannya, lalu kirim ulang bukti yang benar.",
    tone: "neutral",
  },
};

export function isAwaitingVerification(
  submission: Pick<PaymentSubmission, "status">,
): boolean {
  return (
    submission.status === "pending" ||
    submission.status === "needs_clarification"
  );
}

export function summarizePendingSubmissions(
  submissions: readonly PaymentSubmission[],
): { amount: number; count: number } {
  const seen = new Set<string>();
  let amount = 0;
  for (const submission of submissions) {
    if (!isAwaitingVerification(submission) || seen.has(submission.code)) {
      continue;
    }
    seen.add(submission.code);
    amount += submission.amount;
  }
  return { amount, count: seen.size };
}

export function findPendingTopup(
  submissions: readonly PaymentSubmission[],
): PaymentSubmission | null {
  return (
    submissions.find(
      (submission) =>
        submission.kind === "topup" && submission.status === "pending",
    ) ?? null
  );
}

export type TopupFixMode = "update" | "resend";

export function findTopupToFix(
  submissions: readonly PaymentSubmission[],
): { submission: PaymentSubmission; mode: TopupFixMode } | null {
  const latest = [...submissions]
    .filter((submission) => submission.kind === "topup")
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0];
  if (!latest) return null;
  if (latest.status === "needs_clarification") {
    return { submission: latest, mode: "update" };
  }
  if (latest.status === "rejected") {
    return { submission: latest, mode: "resend" };
  }
  return null;
}
