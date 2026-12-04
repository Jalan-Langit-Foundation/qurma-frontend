import { describe, expect, it } from "vitest";
import {
  buildDombaOptions,
  TUNAIKAN_CONTENT,
} from "@/features/landing/lib/content/tunaikan";
import { FALLBACK_PACKAGES } from "@/features/packages";

function decodedMessage(url: string) {
  const text = new URL(url).searchParams.get("text");
  if (text === null) throw new Error("URL WhatsApp tanpa pesan");
  return text;
}

describe("jalur Tunaikan Qurbanmu (Brief V1.1 bagian D & G.1)", () => {
  const options = buildDombaOptions(FALLBACK_PACKAGES);

  it("tiga pilihan domba publik, urut dari Standar", () => {
    expect(options.map((option) => option.name)).toEqual([
      "Domba Standar",
      "Domba Medium",
      "Domba Premium",
    ]);
  });

  it("bobot ditulis sebagai target, harga dari katalog", () => {
    const [standar] = options;
    expect(standar?.weightLabel).toBe("Target bobot 20–25 kg");
    expect(standar?.priceLabel).toBe("Rp1.600.000");
  });

  it("tombol membuka WhatsApp dengan pesan berisi domba pilihan", () => {
    for (const option of options) {
      expect(option.whatsappUrl).toMatch(/^https:\/\/wa\.me\/\d*\?text=/);
      const message = decodedMessage(option.whatsappUrl);
      expect(message).toMatch(/^Assalamu'alaikum Teh Ayu, /);
      expect(message).toContain("pembayaran penuh");
      expect(message).not.toContain("CS QURMA");
      expect(message).not.toContain("Tabungan");
      expect(message).toContain(`Pilihan domba: ${option.name}`);
      expect(message).toContain(`Harga paket: ${option.priceLabel}`);
    }
  });

  it("setiap domba punya foto asli beralt dan penanda dari katalog (Brief F)", () => {
    for (const option of options) {
      expect(option.photo.src).toBeDefined();
      expect(option.photo.alt.length).toBeGreaterThan(10);
      expect(option.badge.length).toBeGreaterThan(0);
    }
    expect(TUNAIKAN_CONTENT.photoNote).not.toMatch(/ilustrasi/i);
    expect(TUNAIKAN_CONTENT.footnote).not.toMatch(/ilustrasi/i);
    expect(TUNAIKAN_CONTENT.footnote).toContain("dokumentasi asli");
  });

  it("alt foto menyebut kategori bobot yang sama dengan katalog", () => {
    for (const [index, option] of options.entries()) {
      const pkg = FALLBACK_PACKAGES[index];
      expect(option.photo.alt).toContain(
        `${pkg?.weightMinKg}–${pkg?.weightMaxKg} kg`,
      );
    }
  });

  it("istilah Grade A/B/C tidak dipakai lagi di publik", () => {
    for (const option of options) {
      const publicText = [
        option.name,
        option.weightLabel,
        option.badge,
        option.photo.alt,
        decodedMessage(option.whatsappUrl),
      ].join(" ");
      expect(publicText).not.toMatch(/grade/i);
    }
  });
});
