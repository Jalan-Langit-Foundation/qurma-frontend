import { describe, expect, it } from "vitest";
import { buildFaqContent } from "@/features/landing/lib/content/faq";
import { FALLBACK_PACKAGES } from "@/features/packages";
import { FALLBACK_SCHEDULE, getPaymentDeadline } from "@/features/program";
import { SAVINGS_POLICY } from "@/features/savings";

const FAQ_CONTENT = buildFaqContent(
  FALLBACK_PACKAGES,
  getPaymentDeadline(FALLBACK_SCHEDULE),
);
const questions = FAQ_CONTENT.items.map((item) => item.question).join("\n");
const answers = FAQ_CONTENT.items.map((item) => String(item.answer)).join(" ");

describe("FAQ (Brief V1.1 H.1 & H.3)", () => {
  it("id pertanyaan unik", () => {
    const ids = FAQ_CONTENT.items.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("items = gabungan semua grup", () => {
    const total = FAQ_CONTENT.groups.reduce((n, g) => n + g.items.length, 0);
    expect(FAQ_CONTENT.items).toHaveLength(total);
  });

  it("memuat FAQ dua jalur (H.1)", () => {
    expect(questions).toMatch(/Apa itu Tunaikan Qurbanmu\?/);
    expect(questions).toMatch(/memilih paket berdasarkan bobot dan harga/);
    expect(questions).toMatch(/pembayaran dan konfirmasinya/);
  });

  it.each([
    ["wajib setor tiap bulan", /wajib menyetor setiap bulan/],
    ["minimum setoran", /minimum setoran/],
    ["cek saldo", /mengecek saldo/],
    ["pembatalan", /dibatalkan/],
    ["tidak lunas", /tidak lunas/],
    ["lokasi", /lokasi pelaksanaan/],
    ["laporan", /dokumentasi dan pelaporan/],
  ])("memuat pertanyaan tabungan: %s (H.3)", (_, pattern) => {
    expect(questions).toMatch(pattern);
  });

  it("menyebut minimum Rp100.000 dan setoran fleksibel", () => {
    expect(answers).toContain("Rp100.000");
    expect(answers).toMatch(/fleksibel/);
  });

  it("pembatalan & saldo belum lunas sesuai acuan tim (angka dari SAVINGS_POLICY)", () => {
    expect(answers).toContain(
      `${SAVINGS_POLICY.refundPercent}% tanpa potongan`,
    );
    expect(answers).toContain(`${SAVINGS_POLICY.refundWorkingDays} hari kerja`);
    expect(answers).toContain(SAVINGS_POLICY.unpaidTransferProgram);
    expect(answers).toMatch(/persetujuan khusus yang Anda centang/);
  });

  it("menyebut harga paket tetap hingga Iduladha 2027", () => {
    expect(answers).toMatch(/tetap dan tidak naik hingga Iduladha 2027/);
  });

  it('daftar paket memakai nama dari data, tanpa "Domba" dobel', () => {
    const answer = String(
      FAQ_CONTENT.items.find((item) => item.id === "faq-tunaikan-paket")
        ?.answer,
    );
    expect(answer).toContain("Domba Standar (20–25 kg)");
    expect(answer).not.toContain("Domba Domba");
  });

  it("batas pelunasan mengikuti jadwal dari CS QURMA", () => {
    const custom = buildFaqContent(
      FALLBACK_PACKAGES,
      getPaymentDeadline({
        ...FALLBACK_SCHEDULE,
        payoffDeadline: "2027-05-03",
        eidAlAdhaDate: "2027-05-17",
      }),
    );
    const text = custom.items.map((item) => String(item.answer)).join(" ");
    expect(text).toContain("H-14 Iduladha");
  });

  it("lokasi 2027 belum diklaim final", () => {
    expect(answers).toMatch(/tahap pemetaan/);
  });

  it("menjelaskan toleransi bobot, penggantian hewan, dan bagian daging", () => {
    expect(answers).not.toMatch(/mekanisme klaim/);
    expect(answers).toMatch(/toleransi penyusutan selama pengiriman/);
    expect(answers).toMatch(/sakit atau mati sebelum penyembelihan/);
    expect(questions).toMatch(/meminta bagian daging qurban/);
    expect(answers).toMatch(/wilayah Bandung yang ditetapkan/);
  });

  it("selaras S&K 6 Des 2026: upgrade paket, laporan H+3, lokasi di luar domisili", () => {
    expect(answers).toMatch(/pindah ke paket dengan harga lebih tinggi/);
    expect(answers).toMatch(/paling lambat H\+3 setelah Iduladha 2027/);
    expect(answers).toMatch(/berbeda dari domisili mudhohi/);
  });
});
