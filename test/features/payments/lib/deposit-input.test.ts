import { describe, expect, it } from "vitest";
import {
  minDepositAmount,
  parseRupiahInput,
  validateDepositInput,
} from "@/features/payments/lib/deposit-input";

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
