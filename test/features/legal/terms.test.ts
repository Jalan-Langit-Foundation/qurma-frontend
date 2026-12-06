import { describe, expect, it } from "vitest";
import { buildTerms, TERMS_META } from "@/features/legal/lib/terms";
import { FALLBACK_PACKAGES } from "@/features/packages";
import { FALLBACK_SCHEDULE, getPaymentDeadline } from "@/features/program";
import { SAVINGS_POLICY } from "@/features/savings";

const build = (websiteRegistration: boolean) =>
  buildTerms({
    packages: FALLBACK_PACKAGES,
    paymentDeadline: getPaymentDeadline(FALLBACK_SCHEDULE),
    schedule: FALLBACK_SCHEDULE,
    websiteRegistration,
  });

const TERMS = build(false);
const text = JSON.stringify(TERMS);

describe("S&K sesuai dokumen S&K Tabungan Qurban & acuan tim 1 Des 2026", () => {
  it("memakai istilah CS QURMA, bukan Admin", () => {
    expect(text).not.toMatch(/\bAdmin\b/);
    expect(text).toContain("CS QURMA");
  });

  it("pembatalan: paling lambat batas pukul 23.59 WIB, refund 100% maks. 7 hari kerja", () => {
    expect(text).toContain(`pukul ${SAVINGS_POLICY.cutoffTime}`);
    expect(text).toContain(
      `dikembalikan ${SAVINGS_POLICY.refundPercent}% tanpa potongan`,
    );
    expect(text).toContain(`${SAVINGS_POLICY.refundWorkingDays} hari kerja`);
    expect(text).toMatch(/setelah batas tidak menerima refund/);
    expect(text).not.toMatch(/14 hari kerja|biaya transfer/);
  });

  it("saldo belum lunas dialihkan hanya dengan persetujuan khusus", () => {
    expect(text).toContain(SAVINGS_POLICY.unpaidTransferProgram);
    expect(text).toMatch(/persetujuan khusus yang dicentang mudhohi/);
    expect(text).toMatch(/bukan pelaksanaan qurban satu domba/);
    expect(text).toMatch(/diklarifikasi terlebih dahulu/);
  });

  it("harga paket tetap hingga Iduladha 2027 dan sesuai katalog", () => {
    expect(text).toMatch(
      /tetap dan tidak mengalami kenaikan hingga Iduladha 2027/,
    );
    expect(text).not.toMatch(/dapat memperbarui harga paket/);
    expect(text).toContain("Rp1.600.000");
    expect(text).toContain("Rp2.990.000");
  });

  it("Surat Perjanjian diganti persetujuan elektronik (arahan 3 Des 2026)", () => {
    const opened = JSON.stringify(build(true));
    for (const doc of [text, opened]) {
      expect(doc).not.toMatch(/Surat Perjanjian|ditandatangani/);
      expect(doc).toMatch(/berlaku sebagai perjanjian partisipasi/);
      expect(doc).toMatch(/tanpa surat perjanjian terpisah/);
    }
    expect(opened).toMatch(
      /menyimpan data akun, versi ketentuan yang disetujui, serta tanggal dan jam persetujuan/,
    );
    expect(opened).toMatch(/tidak pernah tercentang otomatis/);
  });

  it("Tunaikan Qurbanmu tetap didaftarkan melalui CS QURMA", () => {
    expect(JSON.stringify(build(true))).toMatch(
      /Pendaftaran Tunaikan Qurbanmu dilakukan melalui CS QURMA/,
    );
  });

  it("tidak menjanjikan ketentuan teknis yang belum diputuskan", () => {
    expect(text).not.toMatch(/1 kg|mengganti dengan hewan setara/);
  });

  it("menyebut minimum setoran & setoran fleksibel (H.2)", () => {
    expect(text).toContain("Rp100.000");
    expect(text).toMatch(/Tidak ada kewajiban menyetor setiap bulan/);
  });

  it("tidak menyinggung akun/kata sandi selama registrasi belum dibuka (G.2)", () => {
    expect(text).not.toMatch(/kata sandi|membuat akun|data akun/);
  });

  it("setelah registrasi website dibuka, S&K menyebut akun", () => {
    expect(JSON.stringify(build(true))).toMatch(/membuat akun/);
  });

  it("batas pelunasan & bulan mulai mengikuti jadwal CS QURMA", () => {
    const custom = buildTerms({
      packages: FALLBACK_PACKAGES,
      paymentDeadline: getPaymentDeadline({
        ...FALLBACK_SCHEDULE,
        payoffDeadline: "2027-05-03",
        eidAlAdhaDate: "2027-05-17",
      }),
      schedule: { openingMonth: "2026-12" },
      websiteRegistration: false,
    });
    const customText = JSON.stringify(custom);
    expect(customText).toContain("H-14 Iduladha");
    expect(customText).toContain("Desember 2026");
  });

  it("penyelenggara: Yayasan Jalan Langit Peduli dengan SK AHU", () => {
    expect(text).toContain(
      "adalah Yayasan Jalan Langit Peduli (Jalan Langit Foundation), berbadan hukum dengan SK AHU-0024939.AH.01.04.Tahun 2022.",
    );
  });

  it("bobot: rentang paket + toleransi pengiriman, tanpa mekanisme klaim (revisi 6 Des 2026)", () => {
    expect(text).toMatch(/target bobot hidup/);
    expect(text).toMatch(
      /Bobot hidup domba akan disesuaikan dengan rentang bobot pada paket yang dipilih/,
    );
    expect(text).toMatch(/bobot tambahan sebagai toleransi pengiriman/);
    expect(text).toMatch(
      /Mudhohi tidak dapat memilih atau menentukan ekor domba/,
    );
    expect(text).not.toMatch(/klaim/);
    expect(text).not.toMatch(/bukan jaminan angka/);
    expect(text).not.toMatch(/sedang difinalkan/);
  });

  it("hewan sakit/mati diganti sesuai spesifikasi & syariah", () => {
    expect(text).toMatch(
      /sakit atau mati sebelum penyembelihan, Penyelenggara bersama mitra ternak akan mengupayakan penggantian/,
    );
    expect(text).toMatch(/lebih dekat dengan lokasi pelaksanaan/);
  });

  it("bagian daging hanya untuk titik pelaksanaan di wilayah Bandung", () => {
    expect(text).toMatch(
      /meminta bagian daging qurban apabila titik pelaksanaan berada di wilayah Bandung/,
    );
  });

  it("tidak lagi berstatus draf; versi = tanggal pembaruan terakhir", () => {
    expect(TERMS_META.isDraft).toBe(false);
    expect(TERMS.draftNote).toBeNull();
    expect(TERMS_META.updatedAt).toBe("2026-12-06");
    expect(TERMS.updatedAt).toBe(TERMS_META.updatedAt);
  });
});
