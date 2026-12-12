import { describe, expect, it } from "vitest";
import {
  compressProofImage,
  fitWithin,
  needsCompression,
  PROOF_COMPRESSION,
  toJpegName,
} from "@/features/payments/lib/compress-image";

const MB = 1024 * 1024;

describe("needsCompression", () => {
  it("foto besar (JPG/PNG/WEBP) dikompres", () => {
    expect(needsCompression({ type: "image/jpeg", size: 3 * MB })).toBe(true);
    expect(needsCompression({ type: "image/png", size: 2 * MB })).toBe(true);
    expect(needsCompression({ type: "image/webp", size: 5 * MB })).toBe(true);
  });

  it("file kecil dan PDF dikirim apa adanya", () => {
    expect(
      needsCompression({
        type: "image/jpeg",
        size: PROOF_COMPRESSION.minBytes,
      }),
    ).toBe(false);
    expect(needsCompression({ type: "application/pdf", size: 3 * MB })).toBe(
      false,
    );
  });
});

describe("fitWithin", () => {
  it("sisi terpanjang menjadi batas, rasio tetap", () => {
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(1080, 2400, 1600)).toEqual({ width: 720, height: 1600 });
  });

  it("gambar kecil tidak diperbesar", () => {
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
});

describe("toJpegName", () => {
  it.each([
    ["bukti transfer.png", "bukti transfer.jpg"],
    ["IMG_0001.JPEG", "IMG_0001.jpg"],
    ["tanpa-ekstensi", "tanpa-ekstensi.jpg"],
    [".png", "bukti.jpg"],
  ])("%j → %j", (input, expected) => {
    expect(toJpegName(input)).toBe(expected);
  });
});

describe("compressProofImage", () => {
  it("tanpa dukungan browser (atau tidak perlu) → file asli", async () => {
    const pdf = new File([new Uint8Array(10)], "bukti.pdf", {
      type: "application/pdf",
    });
    const photo = new File([new Uint8Array(2 * MB)], "foto.jpg", {
      type: "image/jpeg",
    });
    await expect(compressProofImage(pdf)).resolves.toBe(pdf);
    // Lingkungan Node tidak punya createImageBitmap
    await expect(compressProofImage(photo)).resolves.toBe(photo);
  });
});
