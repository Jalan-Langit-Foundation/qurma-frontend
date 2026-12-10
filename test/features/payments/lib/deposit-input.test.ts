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

  it("bukti harus gambar/PDF dan maksimal 5 MB", () => {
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
        { method: "bsi", amount: 500_000, proof: image(6 * 1024 * 1024) },
        2_200_000,
      ),
    ).toMatchObject({
      ok: false,
      fieldErrors: { proof: expect.stringMatching(/5 MB/) },
    });
  });
});
