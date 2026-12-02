import { describe, expect, it } from "vitest";
import { HERO_CONTENT } from "@/features/landing/lib/content/hero";
import { buildFaqContent } from "@/features/landing/lib/content/faq";
import { buildCalculatorContent } from "@/features/landing/lib/content/planner";
import { FALLBACK_PACKAGES } from "@/features/packages";
import { FALLBACK_SCHEDULE, getPaymentDeadline } from "@/features/program";

const deadline = getPaymentDeadline(FALLBACK_SCHEDULE);

describe("Teks kalkulator di hero (arahan Direktur, 2 Des 2026)", () => {
  it("catatan hero memakai kalimat natural", () => {
    expect(HERO_CONTENT.footnote).toBe(
      "Mulai menabung dari Rp100.000 per setoran. Nominal dan waktunya fleksibel, sesuai kemampuanmu.",
    );
  });

  it("catatan teknis lama sudah dihapus dari hero", () => {
    expect(HERO_CONTENT.footnote).not.toMatch(/bukan harga paket/);
    expect(HERO_CONTENT.footnote).not.toMatch(/jadwal tagihan/);
  });

  it("penjelasan 'bukan jadwal tagihan' tetap ada di hasil kalkulator & FAQ", () => {
    expect(buildCalculatorContent(deadline).disclaimer).toMatch(
      /bukan jadwal tagihan/,
    );
    const faq = buildFaqContent(FALLBACK_PACKAGES, deadline);
    const answers = faq.items.map((item) => String(item.answer)).join(" ");
    expect(answers).toMatch(/bukan jadwal tagihan/);
  });
});
