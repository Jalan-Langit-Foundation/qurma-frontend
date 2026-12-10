import { describe, expect, it } from "vitest";
import { registrationStatusDtoSchema } from "@/features/registration/api/registration.dto";
import { toRegistrationStatus } from "@/features/registration/api/registration.mapper";

describe("GET /registration/status", () => {
  it("memetakan status, ID Peserta, dan pengajuan terakhir (ID Transaksi)", () => {
    const dto = registrationStatusDtoSchema.parse({
      account_status: "needs_clarification",
      participant_code: "QRM-27-000123",
      status_note: "  Nominal di bukti berbeda. ",
      latest_submission: {
        id: 9,
        code: "TRX-20261208-0001",
        method: "bsi",
        amount: "500000",
        status: "needs_clarification",
        note: null,
        submitted_at: "2026-12-08T10:00:00+07:00",
      },
    });
    expect(toRegistrationStatus(dto)).toEqual({
      accountStatus: "needs_clarification",
      participantCode: "QRM-27-000123",
      note: "Nominal di bukti berbeda.",
      latestSubmission: {
        id: 9,
        code: "TRX-20261208-0001",
        // Endpoint registrasi tidak mengirim kind → setoran awal
        kind: "initial",
        method: "bsi",
        amount: 500_000,
        status: "needs_clarification",
        note: null,
        submittedAt: "2026-12-08T10:00:00+07:00",
      },
    });
  });

  it("belum setor → tanpa pengajuan", () => {
    const dto = registrationStatusDtoSchema.parse({
      account_status: "unpaid",
      participant_code: "QRM-27-000124",
      latest_submission: null,
    });
    expect(toRegistrationStatus(dto).latestSubmission).toBeNull();
  });
});
