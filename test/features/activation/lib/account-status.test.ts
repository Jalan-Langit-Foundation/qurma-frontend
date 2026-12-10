import { describe, expect, it } from "vitest";
import {
  ACCOUNT_STATUS_INFO,
  buildStatusTimeline,
  canSubmitInitialDeposit,
  isAccountActive,
} from "@/features/activation/lib/account-status";

describe("status aktivasi akun (arahan Direktur 8 Des 2026)", () => {
  it("lima status dengan label sesuai arahan", () => {
    expect(Object.values(ACCOUNT_STATUS_INFO).map((s) => s.label)).toEqual([
      "Belum Setor",
      "Menunggu Verifikasi",
      "Perlu Klarifikasi",
      "Terverifikasi",
      "Akun Aktif",
    ]);
  });

  it("hanya Akun Aktif yang boleh membuka dashboard", () => {
    expect(isAccountActive("active")).toBe(true);
    expect(isAccountActive("verified")).toBe(false);
    expect(isAccountActive("pending_verification")).toBe(false);
    expect(isAccountActive("unpaid")).toBe(false);
    // Backend lama belum mengirim status → peserta lama tidak terkunci
    expect(isAccountActive(null)).toBe(true);
  });

  it("pengajuan bisa dikirim/diperbaiki selama belum terverifikasi", () => {
    expect(canSubmitInitialDeposit("unpaid")).toBe(true);
    expect(canSubmitInitialDeposit("pending_verification")).toBe(true);
    expect(canSubmitInitialDeposit("needs_clarification")).toBe(true);
    expect(canSubmitInitialDeposit("verified")).toBe(false);
    expect(canSubmitInitialDeposit("active")).toBe(false);
  });

  it("timeline: menunggu verifikasi → langkah 2 berjalan", () => {
    expect(
      buildStatusTimeline("pending_verification").map((s) => s.state),
    ).toEqual(["done", "current", "upcoming", "upcoming"]);
  });

  it("timeline: perlu klarifikasi menggantikan langkah 2 dengan tanda perhatian", () => {
    const steps = buildStatusTimeline("needs_clarification");
    expect(steps[1]).toMatchObject({
      label: "Perlu Klarifikasi",
      state: "attention",
    });
    expect(steps.map((s) => s.state)).toEqual([
      "done",
      "attention",
      "upcoming",
      "upcoming",
    ]);
  });

  it("timeline: akun aktif → semua selesai", () => {
    expect(buildStatusTimeline("active").every((s) => s.state === "done")).toBe(
      true,
    );
  });
});
