import { describe, expect, it } from "vitest";
import {
  countUpValue,
  easeOutCubic,
  MOTION_BOOT_SCRIPT,
  splitWords,
} from "@/lib/motion";

describe("lib/motion", () => {
  it("splitWords memecah kalimat per kata dan mengabaikan spasi berlebih", () => {
    expect(splitWords("  Bersama   Mitra, Menjangkau ")).toEqual([
      "Bersama",
      "Mitra,",
      "Menjangkau",
    ]);
    expect(splitWords("")).toEqual([]);
  });

  it("easeOutCubic dibatasi 0–1", () => {
    expect(easeOutCubic(-1)).toBe(0);
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(2)).toBe(1);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
  });

  it("countUpValue mulai 0 dan berakhir tepat di target", () => {
    expect(countUpValue(669, 0)).toBe(0);
    expect(countUpValue(669, 1)).toBe(669);
    expect(countUpValue(669, 5)).toBe(669);
    expect(countUpValue(669, 0.5)).toBeLessThan(669);
  });

  it("skrip boot menghormati prefers-reduced-motion", () => {
    expect(MOTION_BOOT_SCRIPT).toContain("prefers-reduced-motion: reduce");
    expect(MOTION_BOOT_SCRIPT).toContain('"data-motion","on"');
  });
});
