import { describe, expect, it } from "vitest";
import {
  isPublishable,
  TESTIMONIALS_CONTENT,
} from "@/features/landing/lib/content/testimonials";

const wordCount = (text: string) => text.trim().split(/\s+/).length;

describe("testimoni (Brief V1.1 bagian M)", () => {
  const { items } = TESTIMONIALS_CONTENT;

  it("dua kutipan asli dari LP Scalev, lengkap nama & asal", () => {
    expect(TESTIMONIALS_CONTENT.headline).toEqual({
      line1: "Ketika Qurban Belum",
      line2: "Rutin Sampai ke Desa.",
    });
    expect(items.map((item) => item.name)).toEqual([
      "Ustadz Nugrah Priyana",
      "Ustadz Daud",
    ]);
    for (const item of items) {
      expect(item.quote.trim().length).toBeGreaterThan(20);
      expect(item.detail).toMatch(/^Warga Desa .+, Kab\. Bandung$/);
      expect(item.photo, `${item.name}: foto`).not.toBeNull();
    }
  });

  it("kutipan ringkas (maksimal ±50 kata)", () => {
    for (const item of items) {
      expect(wordCount(item.quote)).toBeLessThanOrEqual(55);
    }
  });

  it("kartu hanya tampil bila bukti izin publikasi tercatat", () => {
    const [base] = items;
    if (!base) throw new Error("data testimoni kosong");
    expect(isPublishable({ ...base, consentRef: null })).toBe(false);
    expect(isPublishable({ ...base, consentRef: "   " })).toBe(false);
    expect(
      isPublishable({ ...base, consentRef: "Formulir izin, 2 Des 2026" }),
    ).toBe(true);
  });
});
