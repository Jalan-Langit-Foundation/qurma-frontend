import { PROGRAM } from "@/config/program";
import { formatWeightRange, type QurbanPackage } from "@/features/packages";
import { SITE_CONFIG } from "@/config/site";
import type { PaymentDeadline, ProgramSchedule } from "@/features/program";
import {
  formatYearMonth,
  SAVINGS_POLICY,
  SAVINGS_PROGRAM,
} from "@/features/savings";
import { formatRupiah } from "@/lib/format";
import type { TermsDocument, TermsItem } from "./types";

const MIN_DEPOSIT = formatRupiah(SAVINGS_PROGRAM.minDepositAmount);
const { legalName, name, contact, legal } = SITE_CONFIG;
const { refundPercent, refundWorkingDays, cutoffTime, unpaidTransferProgram } =
  SAVINGS_POLICY;

export interface TermsInput {
  packages: readonly QurbanPackage[];
  paymentDeadline: PaymentDeadline;
  schedule: Pick<ProgramSchedule, "openingMonth">;
  websiteRegistration: boolean;
}

const registrationItems = (websiteRegistration: boolean): TermsItem[] =>
  websiteRegistration
    ? [
        {
          text: "Pendaftaran Rencanakan Qurbanmu (Tabungan Qurban) dilakukan dengan membuat akun di website. Satu akun digunakan untuk satu orang mudhohi. Pendaftaran Tunaikan Qurbanmu dilakukan melalui CS QURMA di WhatsApp resmi.",
        },
        {
          text: `Sebelum akun dibuat, mudhohi membaca Syarat & Ketentuan versi yang berlaku, lalu mencentang sendiri dua persetujuan: persetujuan atas Syarat & Ketentuan, dan persetujuan khusus pengalihan saldo menjadi ${unpaidTransferProgram} bila tabungan belum lunas. Kedua persetujuan tidak pernah tercentang otomatis.`,
        },
        {
          text: "Persetujuan elektronik tersebut berlaku sebagai perjanjian partisipasi Tabungan Qurban antara mudhohi dan Penyelenggara, tanpa surat perjanjian terpisah. Penyelenggara menyimpan data akun, versi ketentuan yang disetujui, serta tanggal dan jam persetujuan sebagai bukti, dengan akses terbatas.",
        },
        {
          text: "Mudhohi bertanggung jawab menjaga kerahasiaan kata sandi. Penyelenggara tidak pernah meminta kata sandi melalui WhatsApp, telepon, atau email.",
        },
        {
          text: "Perubahan data pribadi dan pengaturan ulang kata sandi dibantu CS QURMA melalui WhatsApp resmi.",
        },
      ]
    : [
        {
          text: "Pendaftaran Rencanakan Qurbanmu (Tabungan Qurban) melalui website belum dibuka. Selama itu, informasi dan konsultasi tersedia melalui CS QURMA di WhatsApp resmi.",
        },
        {
          text: `Saat pendaftaran dibuka, mudhohi memberikan persetujuan atas Syarat & Ketentuan dan persetujuan khusus pengalihan saldo menjadi ${unpaidTransferProgram} secara elektronik dengan mencentang persetujuan di website. Persetujuan ini berlaku sebagai perjanjian partisipasi, tanpa surat perjanjian terpisah.`,
        },
        {
          text: "Perubahan data pribadi diajukan melalui CS QURMA.",
        },
      ];

export const TERMS_META: Pick<
  TermsDocument,
  "title" | "updatedAt" | "isDraft" | "draftNote"
> = {
  title: "Syarat & Ketentuan",
  updatedAt: "2026-12-06",
  isDraft: false,
  draftNote: null,
};

export function buildTerms({
  packages,
  paymentDeadline,
  schedule,
  websiteRegistration,
}: TermsInput): TermsDocument {
  const OPENING = formatYearMonth(schedule.openingMonth);
  const DEADLINE = paymentDeadline.label;
  const DEADLINE_AT = `${DEADLINE} pukul ${cutoffTime}`;

  return {
    ...TERMS_META,
    intro: websiteRegistration
      ? `Dengan mendaftar melalui CS QURMA, membuat akun, atau mencentang persetujuan di website ${PROGRAM.name}, Anda dianggap telah membaca, memahami, dan menyetujui Syarat & Ketentuan ini.`
      : `Dengan mendaftar program ${PROGRAM.name} melalui CS QURMA, Anda dianggap telah membaca, memahami, dan menyetujui Syarat & Ketentuan ini.`,
    sections: [
      {
        id: "ketentuan-umum",
        title: "Ketentuan Umum",
        items: [
          {
            term: "Penyelenggara",
            text: `adalah ${legalName} (${name}), berbadan hukum dengan SK ${legal.institution.identifier}.`,
          },
          {
            term: `QURMA (Qurban Untuk Sesama) ${PROGRAM.year}`,
            text: `adalah program qurban Iduladha ${PROGRAM.periodLabel} yang diselenggarakan oleh Penyelenggara.`,
          },
          {
            text: "Program memiliki dua jalur dengan pilihan paket yang sama:",
            items: [
              "Tunaikan Qurbanmu: mudhohi memilih satu ekor domba dan membayar penuh.",
              "Rencanakan Qurbanmu (Tabungan Qurban): mudhohi menyiapkan dana qurban melalui setoran bertahap hingga lunas.",
            ],
          },
          {
            term: "Mudhohi",
            text: "adalah orang yang mendaftar dan berniat berqurban melalui program ini.",
          },
          {
            term: "CS QURMA",
            text: "adalah petugas Penyelenggara yang melayani pendaftaran, mencatat setoran, dan menyampaikan informasi kepada mudhohi melalui WhatsApp resmi.",
          },
          {
            text: `Website ${PROGRAM.name} berfungsi sebagai sarana informasi dan simulasi. Website ini bukan alat pembayaran, dan setoran tidak dilakukan di dalam website.`,
          },
          {
            text: `Ketentuan ini berlaku selama periode program ${PROGRAM.name}, sejak pembukaan pendaftaran hingga laporan pelaksanaan qurban diterbitkan.`,
          },
        ],
      },
      {
        id: "pendaftaran",
        title: "Pendaftaran dan Data Mudhohi",
        items: [
          {
            text: "Pendaftaran terbuka bagi perorangan yang cakap hukum. Mudhohi di bawah 17 tahun didaftarkan oleh orang tua atau wali.",
          },
          {
            text: "Mudhohi memberikan data sederhana: nama, nomor WhatsApp aktif, paket yang dipilih, dan nama pihak yang akan berqurban. Nama tersebut dipakai sebagai nama shohibul qurban dan pada laporan pelaksanaan.",
          },
          {
            text: "Qurban atas nama orang lain (misalnya orang tua atau almarhum) dikonfirmasi ke CS QURMA sebelum pelunasan.",
          },
          ...registrationItems(websiteRegistration),
          {
            text: "Penyelenggara dapat menolak atau membatalkan pendaftaran yang terbukti memakai data palsu atau menyalahgunakan layanan, setelah lebih dulu menghubungi mudhohi.",
          },
        ],
      },
      {
        id: "paket",
        title: "Paket, Harga, dan Hewan Qurban",
        items: [
          {
            text: "Hewan qurban yang disediakan dalam program QURMA adalah domba yang berasal dari peternak mitra. Setiap hewan wajib memenuhi ketentuan syariat Islam, yaitu sehat, cukup umur, dan tidak memiliki cacat yang menggugurkan keabsahan qurban.",
          },
          {
            text: "Pilihan paket qurban yang tersedia adalah:",
            items: packages.map(
              (pkg) =>
                `${pkg.name}: ${formatRupiah(pkg.target)} (target bobot hidup ${formatWeightRange(pkg)})`,
            ),
          },
          {
            text: `Harga seluruh paket bersifat tetap dan tidak mengalami kenaikan hingga Iduladha ${PROGRAM.year}.`,
          },
          // Revisi Direktur 6 Des 2026 (menggantikan mekanisme klaim bobot)
          {
            text: "Bobot hidup domba akan disesuaikan dengan rentang bobot pada paket yang dipilih. Kesehatan, usia, bobot, dan kelayakan hewan akan diperiksa oleh Tim Program JLF bersama mitra ternak sebelum pelaksanaan qurban.",
          },
          {
            text: "Pemilihan hewan dilakukan oleh Penyelenggara bersama mitra ternak berdasarkan paket yang dipilih. Mudhohi tidak dapat memilih atau menentukan ekor domba secara khusus.",
          },
          {
            text: "Untuk mengantisipasi kemungkinan penyusutan bobot selama proses pengiriman, mitra ternak akan mengupayakan penyediaan hewan dengan bobot tambahan sebagai toleransi pengiriman, dengan tetap mengacu pada spesifikasi paket yang telah ditetapkan.",
          },
          {
            text: "Apabila hewan mengalami sakit atau mati sebelum penyembelihan, Penyelenggara bersama mitra ternak akan mengupayakan penggantian dengan hewan lain yang memenuhi spesifikasi paket dan ketentuan syariat. Penggantian diprioritaskan dari peternak mitra atau sumber hewan alternatif yang lebih dekat dengan lokasi pelaksanaan, sepanjang memenuhi persyaratan tersebut.",
          },
        ],
      },
      {
        id: "pembayaran",
        title: "Pembayaran, Setoran, dan Pelunasan",
        items: [
          {
            term: "Tunaikan Qurbanmu:",
            text: "pembayaran penuh dilakukan sesuai instruksi resmi CS QURMA setelah paket dan ketersediaan domba dikonfirmasi.",
          },
          {
            term: "Rencanakan Qurbanmu:",
            text: `tabungan dapat dimulai paling awal ${OPENING}. Batas akhir pelunasan adalah ${DEADLINE_AT}.${paymentDeadline.note ? ` ${paymentDeadline.note}` : ""} Bila tanggal keagamaan resmi berubah, Penyelenggara menginformasikan keputusan pelaksanaannya melalui CS QURMA.`,
          },
          {
            text: `Nominal dan waktu setoran fleksibel, minimal ${MIN_DEPOSIT} per setoran. Setoran terakhir boleh kurang dari itu bila hanya untuk menutup sisa harga paket. Tidak ada kewajiban menyetor setiap bulan, tetapi mudhohi tetap bertanggung jawab melunasi sampai batas pelunasan.`,
          },
          {
            text: "Setoran yang belum mencapai harga paket adalah saldo persiapan qurban. Setoran sebagian tidak berarti satu domba tertentu sudah dibeli atas nama mudhohi.",
          },
          {
            text: "Pembayaran dan setoran dilakukan hanya ke rekening atau QRIS resmi yang diberikan CS QURMA. Penyelenggara tidak bertanggung jawab atas pembayaran ke rekening atau pihak lain.",
          },
          {
            text: "Bukti transfer atau QRIS dikirim melalui WhatsApp CS QURMA. Saldo dicatat setelah pembayaran diterima dan diverifikasi oleh tim Finance.",
          },
          {
            text: "Mudhohi dapat meminta informasi total saldo terverifikasi dan kekurangan dana melalui CS QURMA.",
          },
          {
            text: "Nominal pada simulasi setoran di website hanya perkiraan perencanaan, bukan jadwal tagihan. Mudhohi boleh menyetor lebih besar atau melunasi lebih cepat.",
          },
          {
            text: "Tabungan ini adalah titipan dana untuk ibadah qurban, bukan pinjaman atau investasi. Tidak ada bunga, imbal hasil, maupun denda keterlambatan.",
          },
          {
            text: "Tabungan dinyatakan lunas bila total setoran terverifikasi sama dengan harga paket.",
          },
        ],
      },

      {
        id: "pembatalan",
        title: "Perubahan Paket, Pembatalan, dan Pengalihan Saldo",
        items: [
          {
            term: "Pindah ke paket yang lebih tinggi",
            text: "dapat diajukan melalui CS QURMA. CS menjelaskan harga paket baru dan tambahan setoran berdasarkan saldo terverifikasi. Perubahan dicatat setelah mudhohi mengonfirmasi pilihannya, dan batas pelunasan tetap berlaku.",
          },
          {
            term: "Pembatalan oleh mudhohi",
            text: `diajukan ke CS QURMA paling lambat ${DEADLINE_AT}. Tanggal dan jam diterimanya permohonan oleh kanal CS menjadi dasar penentuan ketepatan waktu.`,
          },
          {
            text: `Setelah memeriksa identitas, riwayat setoran, dan saldo, Penyelenggara dapat menyetujui permohonan yang memenuhi ketentuan. Saldo terverifikasi dikembalikan ${refundPercent}% tanpa potongan, paling lambat ${refundWorkingDays} hari kerja setelah tanggal persetujuan.`,
          },
          {
            text: "Permohonan yang masuk sebelum batas tetap diproses meskipun pemeriksaan atau persetujuannya selesai setelah tanggal batas. Pengajuan pembatalan setelah batas tidak menerima refund. Kesalahan transaksi atau kewajiban hukum ditangani terpisah.",
          },
          {
            term: "Belum lunas saat batas pelunasan.",
            text: `Bila sampai ${DEADLINE_AT} saldo masih lebih kecil dari harga paket, mudhohi belum memenuhi syarat pembayaran untuk qurban satu domba melalui paket tersebut.`,
          },
          {
            text: `Sesuai persetujuan khusus yang dicentang mudhohi saat pendaftaran, saldo terverifikasi yang belum lunas dialihkan menjadi ${unpaidTransferProgram}. Pengalihan ini bukan pelaksanaan qurban satu domba atas nama mudhohi.`,
          },
          {
            text: "Pengalihan hanya dilakukan setelah tim Finance memverifikasi dana dan bukti persetujuan khusus tersedia. Bila bukti persetujuan tidak tersedia atau terdapat masalah data, saldo tidak langsung dialihkan dan diklarifikasi terlebih dahulu dengan mudhohi.",
          },
        ],
      },
      {
        id: "pelaksanaan",
        title: "Pelaksanaan Qurban dan Laporan",
        items: [
          {
            text: `Setelah dana paket lunas dan diverifikasi, Tim Program melanjutkan pengadaan, penyembelihan, dan penyaluran qurban bersama mitra. Penyembelihan dilakukan pada hari raya Iduladha ${PROGRAM.hijriLabel} atau hari tasyrik, sesuai syariat.`,
          },
          {
            text: "Mudhohi mewakilkan (taukil) penyembelihan dan pembagian daging kepada Penyelenggara. Penyelenggara mengucapkan nama shohibul qurban sesuai data pendaftaran.",
          },
          // Arahan awal Tim Program (disampaikan Direktur 2 Des 2026)
          {
            text: "Mudhohi dapat meminta bagian daging qurban apabila titik pelaksanaan berada di wilayah Bandung yang ditetapkan Penyelenggara. Ketersediaan titik tersebut dikonfirmasi melalui CS QURMA.",
          },
          {
            text: "Daging qurban disalurkan bersama mitra lokal kepada masyarakat yang membutuhkan di wilayah penyaluran Penyelenggara.",
          },
          {
            text: `Laporan pelaksanaan qurban (Shohibul Report) disampaikan CS QURMA melalui WhatsApp paling lambat H+3 setelah Iduladha ${PROGRAM.year}. Bentuk dokumentasi mengikuti bahan yang tersedia dan sudah diverifikasi Tim Program.`,
          },
          {
            text: "Lokasi diprioritaskan menurut asesmen kebutuhan penerima manfaat. Titik final dan jadwal penyembelihan dikonfirmasi Tim Program dan diinformasikan melalui WhatsApp menjelang hari pelaksanaan.",
          },
        ],
      },
      {
        id: "privasi",
        title: "Privasi, Komunikasi, dan Ketentuan Lain",
        items: [
          {
            term: "Data yang dikumpulkan:",
            text: "nama, nomor WhatsApp, email bila diberikan, pilihan paket, dan riwayat setoran. Data hanya dipakai untuk menjalankan program, menghubungi mudhohi, dan menyusun laporan qurban.",
          },
          {
            text: "Penyelenggara tidak menjual atau membagikan data pribadi kepada pihak lain, kecuali diwajibkan hukum. Pengelolaan data mengikuti UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.",
          },
          {
            text: "Mudhohi dapat meminta salinan, perbaikan, atau penghapusan data melalui CS QURMA. Data transaksi tetap disimpan selama diwajibkan untuk pelaporan keuangan yayasan.",
          },
          {
            text: `Komunikasi resmi hanya melalui website ${PROGRAM.name} dan nomor WhatsApp CS QURMA yang tercantum di website. CS QURMA tidak pernah meminta PIN, kode OTP, atau data rahasia lainnya. Waspadai pihak yang mengatasnamakan QURMA dari nomor lain.`,
          },
          {
            term: "Keadaan di luar kendali",
            text: "(bencana alam, wabah penyakit hewan, kebijakan pemerintah, dan sejenisnya) dapat menunda atau mengubah pelaksanaan. Penyelenggara memberi tahu mudhohi secepatnya beserta pilihan yang tersedia.",
          },
          {
            text: "Penyelenggara dapat memperbarui ketentuan ini. Perubahan diumumkan di website dan tidak berlaku surut terhadap setoran yang sudah tercatat.",
          },
          {
            text: `Pertanyaan dan keluhan disampaikan melalui WhatsApp CS QURMA atau email ${contact.email}. Perselisihan diselesaikan secara musyawarah terlebih dahulu.`,
          },
        ],
        outro: `Alamat Penyelenggara: ${contact.address.lines.join(" ")}`,
      },
    ],
  };
}
