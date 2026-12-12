import { describe, expect, it } from "vitest";
import { readProgressPercent } from "@/features/legal/lib/read-progress";

describe("readProgressPercent", () => {
  it("awal gulir → 0%", () => {
    expect(readProgressPercent(0, 2000, 400)).toBe(0);
  });

  it("setengah jalan → 50%", () => {
    expect(readProgressPercent(800, 2000, 400)).toBe(50);
  });

  it("belum benar-benar di akhir tidak dibulatkan ke 100%", () => {
    expect(readProgressPercent(1580, 2000, 400)).toBe(98);
  });

  it("di akhir (dengan toleransi sub-piksel) → 100%", () => {
    expect(readProgressPercent(1600, 2000, 400)).toBe(100);
    expect(readProgressPercent(1597.5, 2000, 400)).toBe(100);
  });

  it("konten pendek yang tidak bisa digulir dianggap terbaca", () => {
    expect(readProgressPercent(0, 400, 400)).toBe(100);
  });
});
