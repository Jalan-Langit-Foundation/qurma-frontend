import { describe, expect, it } from "vitest";
import type { SavingSummaryDto } from "@/features/savings/api/savings.dto";
import {
  toCreateSavingRequest,
  toInstallment,
  toSaving,
} from "@/features/savings/api/savings.mapper";

const baseDto: SavingSummaryDto = {
  id: 7,
  package: { code: "standar", name: "Standar" },
  program_year: 2027,
  status: "active",
  target_amount: 1_900_000,
  total_paid: 814_500,
  paid_this_month: 271_500,
  remaining_amount: 1_085_500,
  progress_percent: 43,
  tenor_months: 7,
  start_month: "2026-10",
  end_month: "2027-04",
  monthly_amount: 271_500,
  last_installment_amount: 271_000,
  next_installment: { month: "2027-01", amount: 271_500 },
  journey: {
    target_selected: true,
    saving_started: true,
    half_reached: false,
    target_reached: false,
    animal_prepared: false,
    qurban_done: false,
    report_received: false,
  },
};

describe("toSaving", () => {
  it("memetakan DTO ke model domain", () => {
    const saving = toSaving(baseDto);
    expect(saving).toMatchObject({
      id: 7,
      packageId: "standar",
      startMonth: "2026-10",
      nextInstallment: { month: "2027-01", amount: 271_500 },
      paidThisMonth: 271_500,
    });
    expect(saving.journey.find((step) => step.current)?.key).toBe(
      "half_reached",
    );
  });

  it("belum ada setoran → tahap 'Mulai menabung' belum selesai", () => {
    const saving = toSaving({ ...baseDto, total_paid: 0 });
    expect(saving.journey[0]).toMatchObject({
      key: "saving_started",
      current: true,
    });
  });

  it("persen dihitung ulang dengan aturan yang sama di seluruh aplikasi (dibulatkan ke bawah)", () => {
    expect(toSaving(baseDto).progressPercent).toBe(42);
  });

  it("memetakan atas nama & nama mudhohi; data lama tanpa field → null", () => {
    expect(
      toSaving({
        ...baseDto,
        qurban_for: "other",
        mudhohi_name: "  Siti Aminah ",
      }),
    ).toMatchObject({ qurbanFor: "other", mudhohiName: "Siti Aminah" });

    expect(toSaving(baseDto)).toMatchObject({
      qurbanFor: null,
      mudhohiName: null,
    });
  });

  it("status konfirmasi nama mudhohi oleh CS; backend lama → belum dikonfirmasi", () => {
    expect(
      toSaving({ ...baseDto, mudhohi_confirmed: true }).mudhohiConfirmed,
    ).toBe(true);
    expect(toSaving(baseDto).mudhohiConfirmed).toBe(false);
  });

  it("kode paket lama/tidak dikenal → packageId null, nama tetap ditampilkan", () => {
    const saving = toSaving({
      ...baseDto,
      package: { code: "start", name: "Start" },
    });
    expect(saving.packageId).toBeNull();
    expect(saving.packageName).toBe("Start");
  });

  it("menolak format bulan yang rusak dari backend", () => {
    expect(() => toSaving({ ...baseDto, start_month: "Oktober" })).toThrow(
      /start_month/,
    );
  });
});

describe("toInstallment", () => {
  it("tidak mengarang tanggal jatuh tempo / tanggal bayar", () => {
    const installment = toInstallment({
      installment_no: 1,
      month: "2026-10",
      amount: 271_500,
      paid_amount: 271_500,
      remaining_amount: 0,
      status: "paid",
      is_final: false,
    });

    expect(installment).toEqual({
      installmentNo: 1,
      month: "2026-10",
      amount: 271_500,
      paidAmount: 271_500,
      remainingAmount: 0,
      status: "paid",
      isFinal: false,
    });
    expect(installment).not.toHaveProperty("paidDate");
    expect(installment).not.toHaveProperty("dueDate");
  });
});

describe("toCreateSavingRequest", () => {
  it("mengirim tenor, tapi tidak mengirim nominal setoran (backend yang menghitung)", () => {
    expect(
      toCreateSavingRequest({
        packageId: "medium",
        startMonth: "2026-12",
        tenorMonths: 5,
        qurbanFor: "other",
        mudhohiName: "Siti Aminah",
      }),
    ).toEqual({
      package_code: "medium",
      start_month: "2026-12",
      tenor_months: 5,
      qurban_for: "other",
      mudhohi_name: "Siti Aminah",
    });
  });
});
