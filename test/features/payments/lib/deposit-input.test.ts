import { describe, expect, it } from "vitest";
import {
  minDepositAmount,
  parseRupiahInput,
  validateDepositInput,
} from "@/features/payments/lib/deposit-input";
import {
  PROOF_CONTENT_ERROR,
  validateDepositSubmission,
} from "@/features/payments/lib/deposit-action";

const image = (size = 200_000, type = "image/jpeg") =>
  new File([new Uint8Array(size)], "bukti.jpg", { type });

describe("input setoran (setoran awal & Tambah Setoran)", () => {
  it("nominal dari input berformat rupiah", () => {
    expect(parseRupiahInput("Rp1.250.000")).toBe(1_250_000);
    expect(parseRupiahInput("")).toBe(0);
  });

  it("desimal di belakang koma dibuang, bukan ikut jadi angka", () => {
    expect(parseRupiahInput("1.500.000,00")).toBe(1_500_000);
    expect(parseRupiahInput("150.000,5")).toBe(150_000);
    expect(parseRupiahInput("150000,")).toBe(150_000);
    // koma ribuan gaya Inggris tetap terbaca utuh
    expect(parseRupiahInput("1,500,000")).toBe(1_500_000);
  });

  it("maksimal 10 digit agar angka tidak meledak", () => {
    expect(parseRupiahInput("9".repeat(30))).toBe(9_999_999_999);
  });

  it("minimum = minimum setoran, kecuali sisa harga lebih kecil", () => {
    expect(minDepositAmount(2_200_000)).toBe(100_000);
    expect(minDepositAmount(60_000)).toBe(60_000);
  });

  it("data lengkap & valid diterima", () => {
    const result = validateDepositInput(
      { method: "qris", amount: 500_000, proof: image() },
      2_200_000,
    );
    expect(result.ok).toBe(true);
  });

  it("metode, nominal, dan bukti wajib", () => {
    const result = validateDepositInput(
      { method: "gopay", amount: 0, proof: null },
      2_200_000,
    );
    expect(result).toEqual({
      ok: false,
      fieldErrors: {
        method: "Pilih metode pembayaran.",
        amount: "Isi nominal setoran.",
        proof: "Unggah bukti transaksi.",
      },
    });
  });

  it("nominal di bawah minimum atau melebihi sisa ditolak", () => {
    expect(
      validateDepositInput(
        { method: "bsi", amount: 50_000, proof: image() },
        2_200_000,
      ),
    ).toMatchObject({
      ok: false,
      fieldErrors: { amount: expect.stringMatching(/minimal Rp100\.000/) },
    });
    expect(
      validateDepositInput(
        { method: "bsi", amount: 3_000_000, proof: image() },
        2_200_000,
      ),
    ).toMatchObject({
      ok: false,
      fieldErrors: { amount: expect.stringMatching(/melebihi sisa/) },
    });
  });

  it("bukti harus gambar/PDF dan maksimal 4 MB", () => {
    expect(
      validateDepositInput(
        { method: "bsi", amount: 500_000, proof: image(1000, "text/plain") },
        2_200_000,
      ),
    ).toMatchObject({
      ok: false,
      fieldErrors: { proof: expect.stringMatching(/Format/) },
    });
    expect(
      validateDepositInput(
        { method: "bsi", amount: 500_000, proof: image(4 * 1024 * 1024 + 1) },
        2_200_000,
      ),
    ).toMatchObject({
      ok: false,
      fieldErrors: { proof: expect.stringMatching(/4 MB/) },
    });
  });
});

describe("validateDepositSubmission (server action)", () => {
  const form = (proof: File) => {
    const data = new FormData();
    data.set("method", "bsi");
    data.set("amount", "500000");
    data.set("proof", proof);
    return data;
  };

  it("file berlabel gambar tapi isinya bukan gambar → ditolak", async () => {
    const fake = new File(["<script>alert(1)</script>"], "bukti.jpg", {
      type: "image/jpeg",
    });
    await expect(
      validateDepositSubmission(form(fake), 2_200_000),
    ).resolves.toEqual({
      ok: false,
      fieldErrors: { proof: PROOF_CONTENT_ERROR },
    });
  });

  it("JPEG asli lolos", async () => {
    const jpeg = new File(
      [new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10])],
      "bukti.jpg",
      { type: "image/jpeg" },
    );
    const result = await validateDepositSubmission(form(jpeg), 2_200_000);
    expect(result.ok).toBe(true);
  });

  it("aturan form tetap berlaku lebih dulu", async () => {
    const jpeg = new File([new Uint8Array([0xff, 0xd8, 0xff])], "b.jpg", {
      type: "image/jpeg",
    });
    const data = form(jpeg);
    data.set("amount", "0");
    const result = await validateDepositSubmission(data, 2_200_000);
    expect(result).toMatchObject({
      ok: false,
      fieldErrors: { amount: expect.any(String) },
    });
  });
});
