import { describe, expect, it } from "vitest";
import {
  findPendingTopup,
  findTopupToFix,
  isAwaitingVerification,
  SUBMISSION_STATUS_INFO,
  summarizePendingSubmissions,
} from "@/features/payments/lib/submission-status";
import type { PaymentSubmission } from "@/features/payments/lib/types";

const submission = (
  overrides: Partial<PaymentSubmission>,
): PaymentSubmission => ({
  id: 1,
  code: "TRX-20261209-0001",
  kind: "topup",
  method: "bsi",
  amount: 300_000,
  status: "pending",
  note: null,
  submittedAt: "2026-12-09T10:00:00+07:00",
  ...overrides,
});

describe("status pengajuan pembayaran (arahan Direktur 9 Des 2026)", () => {
  it("label dipahami peserta, termasuk Perlu Klarifikasi", () => {
    expect(SUBMISSION_STATUS_INFO.pending.label).toBe("Menunggu Verifikasi");
    expect(SUBMISSION_STATUS_INFO.needs_clarification.label).toBe(
      "Perlu Klarifikasi",
    );
    expect(SUBMISSION_STATUS_INFO.verified.label).toBe("Terverifikasi");
  });

  it("hanya pending & perlu klarifikasi yang dianggap menunggu", () => {
    expect(isAwaitingVerification({ status: "pending" })).toBe(true);
    expect(isAwaitingVerification({ status: "needs_clarification" })).toBe(
      true,
    );
    expect(isAwaitingVerification({ status: "verified" })).toBe(false);
    expect(isAwaitingVerification({ status: "rejected" })).toBe(false);
  });

  it("total menunggu tidak memasukkan yang sudah terverifikasi", () => {
    expect(
      summarizePendingSubmissions([
        submission({ code: "TRX-A", amount: 300_000 }),
        submission({
          code: "TRX-B",
          amount: 200_000,
          status: "needs_clarification",
        }),
        submission({ code: "TRX-C", amount: 500_000, status: "verified" }),
      ]),
    ).toEqual({ amount: 500_000, count: 2 });
  });

  it("verifikasi ulang tidak membuat ID Transaksi yang sama dihitung dua kali", () => {
    expect(
      summarizePendingSubmissions([
        submission({ id: 1, code: "TRX-A", status: "needs_clarification" }),
        submission({ id: 2, code: "TRX-A", status: "pending" }),
      ]),
    ).toEqual({ amount: 300_000, count: 1 });
  });
});

describe("findPendingTopup (backend: satu Tambah Setoran pending per tabungan)", () => {
  it("menemukan top-up yang masih menunggu verifikasi", () => {
    const pending = submission({ id: 2, code: "PAY-2" });
    expect(
      findPendingTopup([submission({ status: "verified" }), pending]),
    ).toBe(pending);
  });

  it("setoran awal, klarifikasi, dan yang sudah diproses tidak menghalangi", () => {
    expect(
      findPendingTopup([
        submission({ kind: "initial", status: "pending" }),
        submission({ status: "needs_clarification" }),
        submission({ status: "rejected" }),
        submission({ status: "verified" }),
      ]),
    ).toBeNull();
  });
});

describe("findTopupToFix (tindak lanjut Tambah Setoran)", () => {
  it("klarifikasi terbaru → perbarui pengajuan yang sama", () => {
    const asked = submission({
      code: "PAY-2",
      status: "needs_clarification",
      submittedAt: "2026-12-10T10:00:00+07:00",
    });
    expect(findTopupToFix([submission({ status: "verified" }), asked])).toEqual(
      {
        submission: asked,
        mode: "update",
      },
    );
  });

  it("ditolak terbaru → kirim ulang sebagai pengajuan baru", () => {
    const rejected = submission({ code: "PAY-3", status: "rejected" });
    expect(findTopupToFix([rejected])).toEqual({
      submission: rejected,
      mode: "resend",
    });
  });

  it("penolakan lama yang sudah diganti setoran baru tidak diungkit", () => {
    expect(
      findTopupToFix([
        submission({
          code: "PAY-1",
          status: "rejected",
          submittedAt: "2026-12-01T10:00:00+07:00",
        }),
        submission({
          code: "PAY-2",
          status: "verified",
          submittedAt: "2026-12-05T10:00:00+07:00",
        }),
      ]),
    ).toBeNull();
  });

  it("setoran awal yang ditolak tidak dihitung", () => {
    expect(
      findTopupToFix([submission({ kind: "initial", status: "rejected" })]),
    ).toBeNull();
  });
});
