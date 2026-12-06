import { describe, expect, it } from "vitest";
import { whyQurmaPhotoSizes } from "@/features/landing/lib/photo-sizes";

describe("whyQurmaPhotoSizes", () => {
  it("foto potret/5:4 memakai lebar kolom apa adanya", () => {
    expect(whyQurmaPhotoSizes(1200, 1600)).toBe(
      "(min-width: 1140px) 632px, (min-width: 1024px) calc(60vw - 53px), calc(100vw - 32px)",
    );
    expect(whyQurmaPhotoSizes(1500, 1200)).toContain(
      "(min-width: 1140px) 632px",
    );
  });

  it("foto lanskap 3:2 dihitung selebar tampilnya setelah object-cover", () => {
    // 3:2 / 5:4 = 1.2 -> 632 x 1.2
    expect(whyQurmaPhotoSizes(1600, 1067)).toContain(
      "(min-width: 1140px) 759px",
    );
  });

  it("dimensi tidak valid tidak membuat sizes rusak", () => {
    expect(whyQurmaPhotoSizes(0, 0)).toContain("(min-width: 1140px) 632px");
  });
});
