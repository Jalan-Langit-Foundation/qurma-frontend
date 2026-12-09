import { describe, expect, it } from "vitest";
import {
  minInitialDeposit,
  parseRupiahInput,
  validateInitialDeposit,
} from "@/features/registration/lib/initial-deposit";

const image = (size = 200_000, type = "image/jpeg") =>
  new File([new Uint8Array(size)], "bukti.jpg", { type });

describe("setoran awal", () => {
  it("nominal dari input berformat rupiah", () => {
    expect(parseRupiahInput("Rp1.250.000")).toBe(1_250_000);
    expect(parseRupiahInput("")).toBe(0);
  });

  it("minimum = minimum setoran, kecuali sisa harga lebih kecil", () => {
    expect(minInitialDeposit(2_200_000)).toBe(100_000);
    expect(minInitialDeposit(60_000)).toBe(60_000);
  });

  it("data lengkap & valid diterima", () => {
    const result = validateInitialDeposit(
      { method: "qris", amount: 500_000, proof: image() },
      2_200_000,
    );
    expect(result.ok).toBe(true);
  });

  it("metode, nominal, dan bukti wajib", () => {
    const result = validateInitialDeposit(
      { method: "gopay", amount: 0, proof: null },
      2_200_000,
    );
    expect(result).toEqual({
      ok: false,
      fieldErrors: {
        method: "Pilih metode pembayaran.",
        amount: "Isi nominal setoran awal.",
        proof: "Unggah bukti transaksi.",
      },
    });
  });

  it("nominal di bawah minimum atau melebihi sisa ditolak", () => {
    expect(
      validateInitialDeposit(
        { method: "bsi", amount: 50_000, proof: image() },
        2_200_000,
      ),
    ).toMatchObject({
      ok: false,
      fieldErrors: { amount: expect.stringMatching(/minimal Rp100\.000/) },
    });
    expect(
      validateInitialDeposit(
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
      validateInitialDeposit(
        { method: "bsi", amount: 500_000, proof: image(1000, "text/plain") },
        2_200_000,
      ),
    ).toMatchObject({
      ok: false,
      fieldErrors: { proof: expect.stringMatching(/Format/) },
    });
    expect(
      validateInitialDeposit(
        { method: "bsi", amount: 500_000, proof: image(6 * 1024 * 1024) },
        2_200_000,
      ),
    ).toMatchObject({
      ok: false,
      fieldErrors: { proof: expect.stringMatching(/5 MB/) },
    });
  });
});
