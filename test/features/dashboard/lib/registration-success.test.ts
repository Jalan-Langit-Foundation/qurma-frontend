import { describe, expect, it } from "vitest";
import { buildRegistrationSuccessView } from "@/features/dashboard/lib/registration-success";

const member = { name: "Siti Aminah", email: "siti@mail.com" };
const saving = {
  id: 12,
  code: "QURMA27-0012",
  packageName: "Domba Premium",
  targetAmount: 2_990_000,
  tenorMonths: 3,
  monthlyAmount: 1_000_000,
  lastInstallmentAmount: 990_000,
  startMonth: "2026-12",
} as const;

describe("buildRegistrationSuccessView", () => {
  const view = buildRegistrationSuccessView(saving, member);
  const summary = Object.fromEntries(
    view.summary.map(({ label, value }) => [label, value]),
  );

  it("menampilkan ID peserta dari backend", () => {
    expect(view.participantId).toBe("QURMA27-0012");
  });

  it("ringkasan order sesuai tabungan yang dibuat", () => {
    expect(summary).toEqual({
      Nama: "Siti Aminah",
      Paket: "Domba Premium",
      "Target tabungan": "Rp2.990.000",
      "Rencana setoran": "3 kali setoran (2 × Rp1.000.000 + Rp990.000)",
      "Mulai menabung": "Desember 2026",
    });
  });

  it("langkah setoran meminta ID ditulis di berita transfer", () => {
    expect(view.steps.join(" ")).toContain(
      "Tulis ID Peserta QURMA27-0012 di berita transfer",
    );
  });

  it("pesan konfirmasi setoran ke CS membawa ID peserta", () => {
    expect(view.depositMessage).toContain("ID peserta: QURMA27-0012");
    expect(view.depositMessage).toContain("Paket: Domba Premium");
  });

  it("backend belum mengirim kode → pakai nomor tabungan", () => {
    expect(
      buildRegistrationSuccessView({ ...saving, code: null }, member)
        .participantId,
    ).toBe("#0012");
  });
});
