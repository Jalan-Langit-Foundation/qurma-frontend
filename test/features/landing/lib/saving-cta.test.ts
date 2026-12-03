import { describe, expect, it } from "vitest";
import { getSavingCta } from "@/features/landing/lib/saving-cta";
import { FALLBACK_PACKAGES, resolvePackage } from "@/features/packages";
import { calculateDepositPlan } from "@/features/savings";

describe("CTA kalkulator tabungan", () => {
  it("pesan WhatsApp berisi rencana setoran hasil simulasi", () => {
    const pkg = resolvePackage(FALLBACK_PACKAGES, "standar");
    const cta = getSavingCta(pkg, calculateDepositPlan(pkg.target, 6), false);
    const message = new URL(cta.href).searchParams.get("text") ?? "";

    expect(cta.external).toBe(true);
    expect(message).toMatch(/^Assalamu'alaikum Teh Ayu, /);
    expect(message).toContain("Tabungan Qurban QURMA 2027");
    expect(message).toContain("Hasil simulasi saya:");
    expect(message).toContain("Paket: Domba Standar");
    expect(message).toContain("Harga paket: Rp1.600.000");
    expect(message).toContain(
      "Rencana setoran: 6 kali setoran (5 × Rp270.000 + Rp250.000)",
    );
    expect(message).not.toContain("CS QURMA");
  });

  it("setoran sama rata ditulis satu kali", () => {
    const pkg = resolvePackage(FALLBACK_PACKAGES, "standar");
    const cta = getSavingCta(pkg, calculateDepositPlan(pkg.target, 2), false);
    const message = new URL(cta.href).searchParams.get("text") ?? "";
    expect(message).toContain("2 kali setoran (2 × Rp800.000)");
  });

  it("nama paket & harga di pesan sama dengan katalog untuk semua paket", () => {
    for (const pkg of FALLBACK_PACKAGES) {
      const cta = getSavingCta(pkg, calculateDepositPlan(pkg.target, 7), false);
      const message = new URL(cta.href).searchParams.get("text") ?? "";
      expect(message).toContain(`Paket: ${pkg.name}`);
      expect(message).toContain(
        `Harga paket: Rp${pkg.target.toLocaleString("id-ID")}`,
      );
    }
  });

  it("tanpa hasil simulasi → hanya paket pilihan", () => {
    const pkg = resolvePackage(FALLBACK_PACKAGES, "premium");
    const cta = getSavingCta(pkg, null, false);
    const message = new URL(cta.href).searchParams.get("text") ?? "";
    expect(message).toContain("Paket pilihan saya:");
    expect(message).toContain("Harga paket: Rp2.990.000");
    expect(message).not.toContain("Rencana setoran");
  });

  it("pendaftaran dibuka backend → daftar akun lalu ke form tabungan", () => {
    const pkg = resolvePackage(FALLBACK_PACKAGES, "medium");
    const cta = getSavingCta(pkg, null, true);
    expect(cta.external).toBe(false);
    expect(cta.href).toBe(
      `/register?next=${encodeURIComponent("/tabungan/baru?paket=medium")}`,
    );
  });
});
