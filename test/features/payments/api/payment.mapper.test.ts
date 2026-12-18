import { describe, expect, it } from "vitest";
import { paymentSubmissionDtoSchema } from "@/features/payments/api/payment.dto";
import { toPaymentSubmission } from "@/features/payments/api/payment.mapper";

const dto = {
  id: 7,
  code: "PAY-1F2E3D4C-0000-4000-8000-ABCDEF123456",
  kind: "initial",
  method: "qris",
  amount: 500000,
  status: "pending",
  note: null,
  submitted_at: "2026-12-18T10:00:00.000000Z",
};

describe("pengajuan pembayaran dari backend", () => {
  it("bentuk respons backend terbaru lolos & terpetakan", () => {
    const parsed = paymentSubmissionDtoSchema.parse(dto);
    expect(toPaymentSubmission(parsed)).toEqual({
      id: 7,
      code: dto.code,
      kind: "initial",
      method: "qris",
      amount: 500_000,
      status: "pending",
      note: null,
      submittedAt: dto.submitted_at,
    });
  });

  it("status kosong tepat setelah dibuat dianggap Menunggu Verifikasi", () => {
    const parsed = paymentSubmissionDtoSchema.parse({ ...dto, status: null });
    expect(toPaymentSubmission(parsed).status).toBe("pending");
  });

  it("catatan Finance kosong/spasi menjadi null", () => {
    const parsed = paymentSubmissionDtoSchema.parse({ ...dto, note: "  " });
    expect(toPaymentSubmission(parsed).note).toBeNull();
  });
});
