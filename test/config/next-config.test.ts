import { describe, expect, it } from "vitest";
import nextConfig from "@/next.config";

describe("next.config performa", () => {
  it("partialPrefetching diset false secara eksplisit (payload RSC tidak berlipat, tanpa peringatan)", () => {
    expect(nextConfig.partialPrefetching).toBe(false);
  });

  it("mengizinkan kualitas gambar yang dipakai komponen", () => {
    expect(nextConfig.images?.qualities).toEqual(
      expect.arrayContaining([60, 75, 85]),
    );
  });

  it("tetap memakai cacheComponents dan menyembunyikan X-Powered-By", () => {
    expect(nextConfig.cacheComponents).toBe(true);
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it("server action menerima unggahan bukti setoran (maks. 4 MB + form)", () => {
    expect(nextConfig.experimental?.serverActions?.bodySizeLimit).toBe("4.5mb");
  });
});
