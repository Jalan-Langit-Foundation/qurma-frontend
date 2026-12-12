import { describe, expect, it } from "vitest";
import {
  detectProofKind,
  hasValidProofSignature,
} from "@/features/payments/lib/proof-signature";

const bytes = (...values: (number | string)[]) =>
  new Uint8Array(
    values.flatMap((value) =>
      typeof value === "string"
        ? [...value].map((char) => char.charCodeAt(0))
        : [value],
    ),
  );

const JPEG = bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0x10);
const PNG = bytes(0x89, "PNG", 0x0d, 0x0a, 0x1a, 0x0a, 0, 0);
const WEBP = bytes("RIFF", 0, 0, 0, 0, "WEBPVP8 ");
const PDF = bytes("%PDF-1.7\n");

describe("detectProofKind (magic bytes)", () => {
  it.each([
    [JPEG, "image/jpeg"],
    [PNG, "image/png"],
    [WEBP, "image/webp"],
    [PDF, "application/pdf"],
  ] as const)("mengenali %#", (header, expected) => {
    expect(detectProofKind(header)).toBe(expected);
  });

  it("menolak file lain walau diberi ekstensi gambar", () => {
    expect(detectProofKind(bytes("<html><script>"))).toBeNull();
    expect(detectProofKind(bytes("MZ", 0x90, 0))).toBeNull(); // .exe
    expect(detectProofKind(bytes("RIFF", 0, 0, 0, 0, "WAVE"))).toBeNull();
    expect(detectProofKind(new Uint8Array())).toBeNull();
  });
});

describe("hasValidProofSignature", () => {
  it("melihat isi file, bukan file.type", async () => {
    const fakeJpeg = new File([bytes("<?php echo 1; ?>")], "bukti.jpg", {
      type: "image/jpeg",
    });
    const realPng = new File([PNG], "bukti.jpg", { type: "image/jpeg" });
    await expect(hasValidProofSignature(fakeJpeg)).resolves.toBe(false);
    await expect(hasValidProofSignature(realPng)).resolves.toBe(true);
  });
});
