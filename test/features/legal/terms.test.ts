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
const opened = JSON.stringify(build(true));

describe("S&K sesuai revisi Direktur 6 Des 2026 (Blueprint QURMA 2027)", () => {
  it("tujuh bagian sesuai urutan dokumen", () => {
    expect(TERMS.sections.map((s) => s.title)).toEqual([
      "Ketentuan Umum",
      "Pendaftaran dan Data Mudhohi",
      "Paket, Harga, dan Hewan Qurban",
      "Pembayaran, Setoran, dan Pelunasan",
      "Perubahan Paket, Pembatalan, dan Pengalihan Saldo",
      "Pelaksanaan Qurban dan Laporan",
      "Privasi, Komunikasi, dan Ketentuan Lain",
    ]);
  });

  it("memakai istilah CS QURMA, bukan Admin", () => {
    expect(text).not.toMatch(/\bAdmin\b/);
    expect(text).toContain("CS QURMA");
  });

  it("ketentuan umum: tujuan program, Penyelenggara, lokasi di luar domisili", () => {
    expect(text).toMatch(
      /memperluas pemerataan manfaat daging qurban kepada masyarakat yang membutuhkan/,
    );
    expect(text).toContain(
      "adalah Yayasan Jalan Langit Peduli (Jalan Langit Foundation), yang berbadan hukum berdasarkan SK AHU-0024939.AH.01.04.Tahun 2022.",
    );
    expect(text).toMatch(
      /dilakukan di wilayah yang berbeda dari domisili mudhohi/,
    );
    expect(text).toMatch(/Tunaikan Qurbanmu \(Qurban Utuh\)/);
    expect(text).toMatch(
      /pihak yang atas namanya ibadah qurban dilaksanakan melalui program QURMA/,
    );
  });

  it("batas pelunasan & pembatalan: H-10 Iduladha 2027 pukul 23.59 WIB", () => {
    expect(text).toContain(
      `H-10 Iduladha 2027 (perkiraan 7 Mei 2027), pukul ${SAVINGS_POLICY.cutoffTime}`,
    );
    expect(text).toMatch(
      /Tanggal Iduladha mengikuti penetapan resmi pemerintah/,
    );
  });

  it("refund 100% tanpa potongan, maks. 7 hari kerja", () => {
    expect(text).toContain(
      `${SAVINGS_POLICY.refundPercent}% saldo terverifikasi dikembalikan tanpa potongan biaya`,
    );
    expect(text).toContain(
      `${SAVINGS_POLICY.refundWorkingDays} hari kerja setelah tanggal persetujuan pembatalan`,
    );
    expect(text).toMatch(/tidak memperoleh fasilitas refund/);
    expect(text).not.toMatch(/14 hari kerja|biaya transfer/);
  });

  it("saldo belum lunas dialihkan hanya dengan persetujuan khusus", () => {
    expect(text).toContain(SAVINGS_POLICY.unpaidTransferProgram);
    expect(text).toMatch(
      /Berdasarkan persetujuan khusus yang diberikan peserta saat pendaftaran/,
    );
    expect(text).toMatch(
      /tidak dianggap sebagai pelaksanaan ibadah qurban satu domba/,
    );
    expect(text).toMatch(/harus diklarifikasi terlebih dahulu kepada peserta/);
  });

  it("paket: harga tetap, bobot hidup sesuai rentang, tanpa mekanisme klaim", () => {
    expect(text).toMatch(
      /tetap dan tidak mengalami kenaikan hingga Iduladha 2027/,
    );
    expect(text).toContain("Rp1.600.000");
    expect(text).toContain("Rp2.990.000");
    expect(text).toMatch(/target bobot hidup/);
    expect(text).toMatch(/bobot tambahan sebagai toleransi pengiriman/);
    expect(text).toMatch(
      /Mudhohi tidak dapat memilih atau menentukan domba tertentu secara langsung/,
    );
    expect(text).not.toMatch(/klaim|bukan jaminan angka|sedang difinalkan/);
  });

  it("hewan sakit/mati: penggantian diupayakan dari sumber terdekat", () => {
    expect(text).toMatch(
      /sakit atau mati sebelum penyembelihan, Penyelenggara bersama mitra ternak akan mengupayakan penggantian/,
    );
    expect(text).toMatch(/lebih dekat dengan lokasi pelaksanaan/);
  });

  it("setoran: minimum, tidak wajib bulanan, diverifikasi Finance JLF", () => {
    expect(text).toContain("Rp100.000");
    expect(text).toMatch(/tidak diwajibkan melakukan setoran setiap bulan/);
    expect(text).toMatch(/diverifikasi oleh tim Finance JLF/);
    expect(text).toMatch(/bukan produk pinjaman ataupun investasi/);
  });

  it("pelaksanaan: wakalah/taukil, bagian daging Bandung, Shohibul Report H+3", () => {
    expect(text).toMatch(/kuasa \(wakalah\/taukil\)/);
    expect(text).toMatch(
      /permintaan bagian daging qurban apabila lokasi pelaksanaan berada di wilayah Bandung/,
    );
    expect(text).toMatch(/paling lambat H\+3 setelah Iduladha 2027/);
  });

  it("privasi: UU PDP, hak akses/perbaikan/penghapusan, identitas Penyelenggara", () => {
    expect(text).toMatch(/Undang-Undang Nomor 27 Tahun 2022/);
    expect(text).toMatch(/akses, perbaikan, atau penghapusan data pribadi/);
    expect(TERMS.organizer).toEqual({
      title: "Identitas Penyelenggara",
      name: "Yayasan Jalan Langit Peduli (Jalan Langit Foundation)",
      addressLines: expect.arrayContaining([
        expect.stringContaining("Jl. Saturnus Tengah I No. 1"),
      ]),
      mapsUrl: expect.stringMatching(/^https:\/\//),
      email: "jalanlangitfoundation@gmail.com",
      website: {
        label: "qurma.jalanlangitfoundation.id",
        href: "https://qurma.jalanlangitfoundation.id",
      },
    });
  });

  it("persetujuan elektronik: dua centang terpisah, tidak otomatis", () => {
    for (const doc of [text, opened]) {
      expect(doc).not.toMatch(/Surat Perjanjian|ditandatangani/);
      expect(doc).toMatch(/dua persetujuan secara terpisah/);
      expect(doc).toMatch(/tidak dicentang secara otomatis/);
    }
    expect(opened).toMatch(
      /versi ketentuan yang disetujui, serta tanggal dan waktu persetujuan/,
    );
  });

  it("Tunaikan Qurbanmu didaftarkan melalui WhatsApp resmi CS QURMA", () => {
    expect(opened).toMatch(
      /pendaftaran Tunaikan Qurbanmu \(Qurban Utuh\) dilakukan melalui WhatsApp resmi CS QURMA/,
    );
  });

  it("tidak menyinggung akun/kata sandi selama registrasi belum dibuka (G.2)", () => {
    expect(text).not.toMatch(/kata sandi|membuat akun|dashboard akun/);
  });

  it("setelah registrasi website dibuka, S&K menyebut akun & dashboard", () => {
    expect(opened).toMatch(/membuat akun/);
    expect(opened).toMatch(/dashboard akun QURMA/);
    expect(opened).toMatch(/kata sandi/);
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
    expect(customText).toContain("H-14 Iduladha 2027");
    expect(customText).toContain("Desember 2026");
  });

  it("tidak berstatus draf; versi = tanggal pembaruan terakhir", () => {
    expect(TERMS_META.isDraft).toBe(false);
    expect(TERMS.draftNote).toBeNull();
    expect(TERMS_META.updatedAt).toBe("2026-12-06");
    expect(TERMS.updatedAt).toBe(TERMS_META.updatedAt);
  });
});
