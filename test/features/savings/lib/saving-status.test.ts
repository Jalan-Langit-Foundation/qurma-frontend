import { describe, expect, it } from "vitest";
import { isSavingInProgress, isSavingPaidOff } from "@/features/savings";

describe("isSavingPaidOff", () => {
  it("lunas bila status completed", () => {
    expect(
      isSavingPaidOff({ status: "completed", remainingAmount: 100_000 }),
    ).toBe(true);
  });

  it("lunas bila sisa sudah nol walau status belum diperbarui", () => {
    expect(isSavingPaidOff({ status: "active", remainingAmount: 0 })).toBe(
      true,
    );
  });

  it("belum lunas bila masih ada sisa", () => {
    expect(
      isSavingPaidOff({ status: "active", remainingAmount: 230_000 }),
    ).toBe(false);
  });
});

describe("isSavingInProgress", () => {
  it("active & overdue berjalan; completed & cancelled tidak", () => {
    expect(isSavingInProgress("active")).toBe(true);
    expect(isSavingInProgress("overdue")).toBe(true);
    expect(isSavingInProgress("completed")).toBe(false);
    expect(isSavingInProgress("cancelled")).toBe(false);
  });
});
