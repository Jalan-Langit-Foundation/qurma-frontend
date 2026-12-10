import { describe, expect, it } from "vitest";
import {
  DEPOSIT_HISTORY,
  PAYMENT_HISTORY,
} from "@/features/dashboard/lib/history-copy";

describe("istilah riwayat", () => {
  it("tautan silang mengarah ke anchor masing-masing", () => {
    expect(PAYMENT_HISTORY.href).toBe(`/dashboard#${PAYMENT_HISTORY.anchor}`);
    expect(DEPOSIT_HISTORY.href).toBe(
      `/tabungan/jadwal#${DEPOSIT_HISTORY.anchor}`,
    );
  });

  it("membedakan pengajuan dan dana yang sudah masuk saldo", () => {
    expect(PAYMENT_HISTORY.description).toMatch(/ajukan/);
    expect(DEPOSIT_HISTORY.description).toMatch(/masuk saldo/);
  });
});
