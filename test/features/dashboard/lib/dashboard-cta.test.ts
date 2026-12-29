import { describe, expect, it } from "vitest";
import { ROUTES } from "@/config/navigation";
import {
  buildEmptyStateCta,
  buildSavingCta,
} from "@/features/dashboard/lib/dashboard-cta";

const member = { name: "Budi Santoso", email: "budi@mail.com" };
const saving = {
  id: 7,
  packageName: "Start",
  mudhohiName: "Siti Aminah",
  mudhohiConfirmed: false,
} as const;

describe("buildSavingCta", () => {
  it.each(["active", "overdue"] as const)(
    "status %s → Tambah Setoran (unggah bukti di website)",
    (status) => {
      expect(buildSavingCta({ ...saving, status }, member)).toEqual({
        label: "Tambah Setoran",
        href: ROUTES.addDeposit,
        external: false,
        icon: "deposit",
      });
    },
  );

  it("lunas → lacak persiapan (halaman internal)", () => {
    expect(buildSavingCta({ ...saving, status: "completed" }, member)).toEqual({
      label: "Lacak Persiapan",
      href: ROUTES.qurban(7),
      external: false,
      icon: "track",
    });
  });

  it("dibatalkan → chat CS QURMA", () => {
    const cta = buildSavingCta({ ...saving, status: "cancelled" }, member);
    expect(cta).toMatchObject({ label: "Chat CS QURMA", icon: "chat" });
    expect(cta.external).toBe(true);
  });
});

describe("buildEmptyStateCta", () => {
  it("pendaftaran dibuka → halaman buat tabungan", () => {
    expect(buildEmptyStateCta(true)).toMatchObject({
      href: ROUTES.newSaving,
      external: false,
    });
  });

  it("pendaftaran ditutup → daftar lewat WhatsApp CS QURMA", () => {
    const cta = buildEmptyStateCta(false);
    expect(cta.label).toBe("Daftar via WhatsApp");
    expect(cta.href).toMatch(/^https:\/\/wa\.me\//);
  });
});
