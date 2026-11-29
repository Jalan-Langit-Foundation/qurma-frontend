import { describe, expect, it } from "vitest";
import { PARTNERS_CONTENT } from "@/features/landing/lib/content/partners";

describe("section Mitra Kolaborasi", () => {
  it("memakai copy yang disetujui tim", () => {
    expect(PARTNERS_CONTENT.label).toBe("Mitra Kolaborasi");
    expect(PARTNERS_CONTENT.headline).toEqual({
      line1: "Bersama Mitra,",
      line2: "Menjangkau Lebih Luas.",
    });
    expect(PARTNERS_CONTENT.description).toBe(
      "Kolaborasi menjadi bagian penting dalam memperluas jangkauan manfaat QURMA.",
    );
  });

  it("setiap mitra punya id unik, nama, dan logo", () => {
    const ids = PARTNERS_CONTENT.partners.map((partner) => partner.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const partner of PARTNERS_CONTENT.partners) {
      expect(partner.name.trim().length).toBeGreaterThan(2);
      expect(partner.logo).toBeDefined();
    }
  });

  it("mitra diurutkan sesuai abjad agar netral", () => {
    const names = PARTNERS_CONTENT.partners.map((partner) =>
      partner.name.toLowerCase(),
    );
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});
