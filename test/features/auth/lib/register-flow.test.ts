import { describe, expect, it } from "vitest";
import {
  buildConsentLabels,
  packageIdFromParams,
  REGISTER_STEPS,
  registerStepHref,
} from "@/features/auth/lib/register-flow";
import {
  availableDepositCounts,
  buildRegisterReview,
  formatConsentTime,
  pickAccountErrors,
  resolvePlannedCount,
} from "@/features/auth/lib/register-review";
import { FALLBACK_PACKAGES } from "@/features/packages";
import { FALLBACK_SCHEDULE } from "@/features/program";

describe("alur daftar 3 langkah", () => {
  it("urutan & label langkah", () => {
    expect(REGISTER_STEPS.map((step) => step.label)).toEqual([
      "Isi Data",
      "Baca & Setujui S&K",
      "Rekap Order",
    ]);
  });

  it("?next ikut dibawa antar langkah", () => {
    const next = "/tabungan/baru?paket=medium";
    expect(registerStepHref("rekap", next)).toBe(
      `/register/rekap?next=${encodeURIComponent(next)}`,
    );
    expect(registerStepHref("data", null)).toBe("/register");
  });

  it("paket dari ?paket atau dari ?next tombol Mulai Tabungan", () => {
    expect(packageIdFromParams("premium", null)).toBe("premium");
    expect(packageIdFromParams(null, "/tabungan/baru?paket=medium")).toBe(
      "medium",
    );
    expect(packageIdFromParams(null, "https://situs-palsu.com?paket=x")).toBe(
      null,
    );
    expect(packageIdFromParams(null, null)).toBeNull();
  });

  it("persetujuan khusus menyebut batas waktu & bukan qurban atas nama mudhohi", () => {
    const labels = buildConsentLabels("7 Mei 2027 pukul 23.59 WIB");
    expect(labels.terms).toMatch(/Syarat & Ketentuan Tabungan QURMA/);
    expect(labels.terms).toMatch(/berlaku sebagai perjanjian partisipasi/);
    expect(labels.sedekahTransfer).toContain("7 Mei 2027 pukul 23.59 WIB");
    expect(labels.sedekahTransfer).toContain("Sedekah Daging Qurban");
    expect(labels.sedekahTransfer).toMatch(/bukan qurban satu domba/);
  });
});

describe("Rencana Tabunganmu", () => {
  it("pilihan 2–6 kali dibatasi sisa bulan", () => {
    expect(availableDepositCounts(6)).toEqual([2, 3, 4, 5, 6]);
    expect(availableDepositCounts(4)).toEqual([2, 3, 4]);
    expect(availableDepositCounts(1)).toEqual([1]);
    expect(availableDepositCounts(0)).toEqual([]);
  });

  it("pilihan pengguna dipakai bila tersedia, selain itu yang terbanyak", () => {
    expect(resolvePlannedCount(3, [2, 3, 4])).toBe(3);
    expect(resolvePlannedCount(6, [2, 3, 4])).toBe(4);
    expect(resolvePlannedCount(6, [])).toBeNull();
  });

  it("waktu persetujuan dalam WIB", () => {
    expect(formatConsentTime("2026-12-02T15:10:00.000Z")).toBe(
      "2 Des 2026, 22.10",
    );
  });
});

describe("buildRegisterReview (Rekap Order)", () => {
  const base = {
    packages: FALLBACK_PACKAGES,
    schedule: FALLBACK_SCHEDULE,
    currentMonth: null,
    packageId: "medium",
    depositCount: 6,
  };

  it("paket, harga, dan rencana mengikuti pilihan", () => {
    const view = buildRegisterReview(base);
    expect(view.selected.id).toBe("medium");
    expect(view.packageOptions.map((option) => option.value)).toEqual([
      "standar",
      "medium",
      "premium",
    ]);
    expect(view.packageOptions[1]?.description).toContain("Rp2.200.000");
    expect(view.plan?.depositCount).toBe(6);
    expect(view.deadlineAt).toMatch(/pukul 23\.59 WIB$/);
  });

  it("ganti paket → nominal rencana ikut berubah", () => {
    const premium = buildRegisterReview({ ...base, packageId: "premium" });
    const medium = buildRegisterReview(base);
    expect(premium.plan?.depositAmount).toBeGreaterThan(
      medium.plan?.depositAmount ?? 0,
    );
  });

  it("galat backend untuk field langkah 1 dipisahkan", () => {
    expect(
      pickAccountErrors({ email: "Email sudah terdaftar", package_code: "x" }),
    ).toEqual({ email: "Email sudah terdaftar" });
    expect(pickAccountErrors({ package_code: "x" })).toBeNull();
    expect(pickAccountErrors(undefined)).toBeNull();
  });
});
