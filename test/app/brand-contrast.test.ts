import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buttonClassName } from "@/components/ui/button-styles";

const css = readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");

function token(name: string): string {
  const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6});`));
  const value = match?.[1];
  if (!value) throw new Error(`Token --color-${name} tidak ditemukan`);
  return value;
}

function channel(hex: string, offset: number): number {
  const c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  return (
    0.2126 * channel(hex, 1) +
    0.7152 * channel(hex, 3) +
    0.0722 * channel(hex, 5)
  );
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

describe("kontras warna brand", () => {
  it.each(["brand-solid", "brand-solid-hover", "brand-solid-active"])(
    "teks putih di atas %s lolos WCAG AA (>= 4.5:1)",
    (name) => {
      expect(contrast("#ffffff", token(name))).toBeGreaterThanOrEqual(4.5);
    },
  );

  it("brand biasa tidak cukup untuk teks putih kecil (alasan token solid)", () => {
    expect(contrast("#ffffff", token("brand"))).toBeLessThan(4.5);
  });

  it("tombol utama memakai isian solid, bukan bg-brand", () => {
    const classes = buttonClassName({ variant: "primary" }).split(" ");
    expect(classes).toContain("bg-brand-solid");
    expect(classes).not.toContain("bg-brand");
  });
});
