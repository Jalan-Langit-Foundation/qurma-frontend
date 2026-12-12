import { describe, expect, it } from "vitest";
import { parseRetryAfter } from "@/lib/api/retry-after";

describe("parseRetryAfter", () => {
  it("angka detik", () => {
    expect(parseRetryAfter("30")).toBe(30);
    expect(parseRetryAfter(" 59 ")).toBe(59);
  });

  it("tanggal HTTP → selisih detik dari sekarang", () => {
    const now = Date.parse("2026-12-12T10:00:00Z");
    expect(parseRetryAfter("Sat, 12 Dec 2026 10:01:30 GMT", now)).toBe(90);
  });

  it("dibatasi 1 detik s.d. 15 menit", () => {
    expect(parseRetryAfter("0")).toBe(1);
    expect(parseRetryAfter("99999")).toBe(900);
    const now = Date.parse("2026-12-12T10:00:00Z");
    expect(parseRetryAfter("Sat, 12 Dec 2026 09:00:00 GMT", now)).toBe(1);
  });

  it("kosong/tidak valid → null", () => {
    expect(parseRetryAfter(null)).toBeNull();
    expect(parseRetryAfter("")).toBeNull();
    expect(parseRetryAfter("besok")).toBeNull();
  });
});
