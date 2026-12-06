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
          text: "Pendaftaran Rencanakan Qurbanmu (Tabungan Qurban) dilakukan dengan membuat akun melalui website QURMA. Satu akun digunakan untuk satu peserta tabungan. Sementara itu, pendaftaran Tunaikan Qurbanmu (Qurban Utuh) dilakukan melalui WhatsApp resmi CS QURMA.",
        },
        {
          text: `Sebelum pendaftaran diselesaikan, peserta wajib membaca Syarat & Ketentuan yang berlaku dan memberikan dua persetujuan secara terpisah, yaitu persetujuan terhadap Syarat & Ketentuan program serta persetujuan khusus mengenai pengalihan saldo menjadi ${unpaidTransferProgram} apabila tabungan tidak mencapai pelunasan sesuai batas waktu. Kedua persetujuan diberikan secara sadar dan tidak dicentang secara otomatis.`,
        },
        {
          text: "Persetujuan elektronik yang diberikan peserta dicatat sebagai bukti persetujuan terhadap ketentuan program. Penyelenggara menyimpan informasi akun, versi ketentuan yang disetujui, serta tanggal dan waktu persetujuan dengan akses yang dibatasi kepada pihak berwenang.",
        },
        {
          text: "Peserta bertanggung jawab menjaga kerahasiaan kata sandi akun. Penyelenggara tidak pernah meminta kata sandi melalui WhatsApp, telepon, maupun email.",
        },
        {
          text: "Perubahan data pribadi dan permohonan pengaturan ulang kata sandi dapat diajukan melalui CS QURMA pada kanal WhatsApp resmi.",
        },
      ]
    : [
        {
          text: "Pendaftaran Rencanakan Qurbanmu (Tabungan Qurban) melalui website belum dibuka. Selama itu, informasi dan konsultasi tersedia melalui WhatsApp resmi CS QURMA. Pendaftaran Tunaikan Qurbanmu (Qurban Utuh) dilakukan melalui WhatsApp resmi CS QURMA.",
        },
        {
          text: `Saat pendaftaran dibuka, peserta wajib membaca Syarat & Ketentuan yang berlaku dan memberikan dua persetujuan secara terpisah, yaitu persetujuan terhadap Syarat & Ketentuan program serta persetujuan khusus mengenai pengalihan saldo menjadi ${unpaidTransferProgram} apabila tabungan tidak mencapai pelunasan sesuai batas waktu. Kedua persetujuan diberikan secara sadar dan tidak dicentang secara otomatis.`,
        },
        {
          text: "Perubahan data pribadi dapat diajukan melalui CS QURMA pada kanal WhatsApp resmi.",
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

const deadlineWithTime = (deadline: PaymentDeadline) =>
  `${deadline.relativeLabel} ${PROGRAM.year} (${deadline.isEstimate ? "perkiraan " : ""}${deadline.dateLabel}), pukul ${cutoffTime}`;

export function buildTerms({
  packages,
  paymentDeadline,
  schedule,
  websiteRegistration,
}: TermsInput): TermsDocument {
  const OPENING = formatYearMonth(schedule.openingMonth);
  const DEADLINE_AT = deadlineWithTime(paymentDeadline);
  const WEBSITE = `Website ${PROGRAM.name}`;

  return {
    ...TERMS_META,
    intro: websiteRegistration
      ? `Dengan melakukan pendaftaran melalui CS QURMA, membuat akun, dan memberikan persetujuan melalui website ${PROGRAM.name}, peserta menyatakan telah membaca, memahami, dan menyetujui Syarat & Ketentuan yang berlaku sesuai dengan layanan yang diikuti. Syarat & Ketentuan ini mengatur pendaftaran, pilihan paket, pembayaran, pengelolaan dana, pelaksanaan qurban, serta hak dan kewajiban peserta maupun Penyelenggara.`
      : `Dengan melakukan pendaftaran melalui CS QURMA, peserta menyatakan telah membaca, memahami, dan menyetujui Syarat & Ketentuan yang berlaku sesuai dengan layanan yang diikuti. Syarat & Ketentuan ini mengatur pendaftaran, pilihan paket, pembayaran, pengelolaan dana, pelaksanaan qurban, serta hak dan kewajiban peserta maupun Penyelenggara.`,
    sections: [
      {
        id: "ketentuan-umum",
        title: "Ketentuan Umum",
        items: [
          {
            term: `QURMA (Qurban Untuk Sesama) ${PROGRAM.year}`,
            text: `adalah program qurban Iduladha ${PROGRAM.periodLabel} yang diselenggarakan oleh ${name} dengan tujuan memfasilitasi pelaksanaan ibadah qurban serta memperluas pemerataan manfaat daging qurban kepada masyarakat yang membutuhkan.`,
          },
          {
            term: "Penyelenggara",
            text: `adalah ${legalName} (${name}), yang berbadan hukum berdasarkan SK ${legal.institution.identifier}.`,
          },
          {
            text: "Pelaksanaan penyembelihan dan penyaluran daging qurban dilakukan di wilayah yang berbeda dari domisili mudhohi. Lokasi pelaksanaan ditetapkan oleh Penyelenggara berdasarkan pemetaan kebutuhan masyarakat, dengan mengutamakan wilayah yang memiliki keterbatasan akses terhadap pembagian daging qurban.",
          },
          {
            text: "Program QURMA menyediakan dua pilihan layanan dengan paket hewan qurban yang sama:",
            items: [
              "Tunaikan Qurbanmu (Qurban Utuh): pelaksanaan qurban melalui pembayaran penuh sesuai harga paket yang dipilih.",
              "Rencanakan Qurbanmu (Tabungan Qurban): persiapan dana qurban melalui setoran bertahap hingga mencapai harga paket yang dipilih.",
            ],
          },
          {
            term: "Mudhohi",
            text: "adalah pihak yang atas namanya ibadah qurban dilaksanakan melalui program QURMA, baik mendaftar secara langsung maupun melalui pihak yang mewakilinya.",
          },
          {
            term: "CS QURMA",
            text: "adalah petugas resmi Penyelenggara yang memberikan layanan informasi, pendampingan pendaftaran, pencatatan setoran, dan komunikasi kepada peserta melalui WhatsApp resmi.",
          },
          {
            text: websiteRegistration
              ? `${WEBSITE} berfungsi sebagai sarana informasi program, simulasi tabungan, pendaftaran Tabungan Qurban, serta pemantauan progres dan riwayat setoran melalui akun peserta. Pembayaran tidak dilakukan secara langsung di dalam website, melainkan melalui kanal pembayaran resmi yang diinformasikan oleh CS QURMA.`
              : `${WEBSITE} berfungsi sebagai sarana informasi program dan simulasi tabungan. Pembayaran tidak dilakukan secara langsung di dalam website, melainkan melalui kanal pembayaran resmi yang diinformasikan oleh CS QURMA.`,
          },
          {
            text: `Ketentuan ini berlaku selama periode penyelenggaraan ${PROGRAM.name}, sejak pembukaan pendaftaran hingga diterbitkannya laporan pelaksanaan qurban.`,
          },
        ],
      },
      {
        id: "pendaftaran",
        title: "Pendaftaran dan Data Mudhohi",
        items: [
          {
            text: "Pendaftaran terbuka bagi perorangan. Apabila mudhohi berusia di bawah 17 tahun, proses pendaftaran dan persetujuan terhadap ketentuan program dilakukan oleh orang tua atau wali yang bertanggung jawab.",
          },
          {
            text: websiteRegistration
              ? "Pendaftar wajib memberikan data yang benar dan dapat dihubungi, meliputi nama pendaftar, nomor WhatsApp aktif, pilihan paket qurban, serta nama mudhohi. Untuk pendaftaran melalui website, pendaftar juga memberikan alamat email aktif yang digunakan untuk membuat akun."
              : "Pendaftar wajib memberikan data yang benar dan dapat dihubungi, meliputi nama pendaftar, nomor WhatsApp aktif, pilihan paket qurban, serta nama mudhohi.",
          },
          {
            text: "Apabila qurban akan dilaksanakan atas nama pihak selain pendaftar, termasuk pihak yang telah meninggal dunia, pendaftar wajib mengonfirmasikan informasi tersebut kepada CS QURMA sebelum pelunasan. Pelaksanaannya mengikuti ketentuan syariah dan prosedur yang ditetapkan oleh Penyelenggara.",
          },
          ...registrationItems(websiteRegistration),
          {
            text: "Penyelenggara berhak menolak atau membatalkan pendaftaran apabila ditemukan penggunaan data palsu, informasi yang tidak dapat dipertanggungjawabkan, atau penyalahgunaan layanan. Sebelum mengambil tindakan tersebut, Penyelenggara akan menghubungi peserta untuk melakukan klarifikasi.",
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
                `${pkg.name}: ${formatRupiah(pkg.target)} (target bobot hidup ${formatWeightRange(pkg)}).`,
            ),
          },
          {
            text: `Harga seluruh paket bersifat tetap dan tidak mengalami kenaikan hingga Iduladha ${PROGRAM.year}.`,
          },
          {
            text: "Bobot hidup domba akan disesuaikan dengan rentang bobot pada paket yang dipilih. Kesehatan, usia, bobot, dan kelayakan hewan akan diperiksa oleh Tim Program JLF bersama mitra ternak sebelum pelaksanaan qurban.",
          },
          {
            text: "Pemilihan domba dilakukan oleh Penyelenggara bersama mitra ternak berdasarkan jenis paket dan spesifikasi yang telah ditetapkan. Mudhohi tidak dapat memilih atau menentukan domba tertentu secara langsung.",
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
            term: "Tunaikan Qurbanmu (Qurban Utuh).",
            text: "Pembayaran dilakukan secara penuh sesuai harga paket yang dipilih melalui instruksi pembayaran resmi dari CS QURMA, setelah pilihan paket dan ketersediaan hewan dikonfirmasi.",
          },
          {
            term: "Rencanakan Qurbanmu (Tabungan Qurban).",
            text: `Peserta dapat mempersiapkan dana qurban melalui setoran bertahap sejak periode pembukaan program, yaitu ${OPENING}. Batas akhir pelunasan adalah ${DEADLINE_AT}. Tanggal Iduladha mengikuti penetapan resmi pemerintah. Apabila terdapat perubahan tanggal, Penyelenggara akan menyampaikan penyesuaian jadwal melalui kanal komunikasi resmi.`,
          },
          {
            text: `Nominal dan waktu setoran Tabungan Qurban bersifat fleksibel dengan ketentuan minimum ${MIN_DEPOSIT} per setoran. Setoran terakhir dapat berjumlah kurang dari ${MIN_DEPOSIT} apabila hanya diperlukan untuk melunasi sisa harga paket.`,
          },
          {
            text: "Peserta tidak diwajibkan melakukan setoran setiap bulan. Namun, peserta tetap bertanggung jawab memastikan seluruh dana qurban telah mencapai harga paket sebelum batas akhir pelunasan yang ditetapkan.",
          },
          {
            text: "Setoran yang belum mencapai harga paket merupakan saldo persiapan qurban. Setoran sebagian tidak berarti bahwa satu domba tertentu telah dibeli atau disiapkan atas nama mudhohi.",
          },
          {
            text: "Seluruh pembayaran dan setoran dilakukan melalui rekening bank atau QRIS resmi yang diinformasikan oleh CS QURMA. Penyelenggara tidak bertanggung jawab atas pembayaran yang dilakukan kepada pihak atau rekening yang tidak ditetapkan secara resmi.",
          },
          {
            text: "Peserta wajib menyampaikan bukti pembayaran melalui WhatsApp resmi CS QURMA untuk keperluan pencatatan dan verifikasi.",
          },
          {
            text: "Setiap setoran akan dicatat sebagai saldo tabungan setelah dana diterima dan diverifikasi oleh tim Finance JLF.",
          },
          {
            text: websiteRegistration
              ? "Peserta dapat memantau informasi saldo, progres tabungan, dan riwayat setoran terverifikasi melalui dashboard akun QURMA. Apabila terdapat transaksi yang belum tercatat atau informasi yang tidak sesuai, peserta dapat menghubungi CS QURMA untuk klarifikasi."
              : "Peserta dapat meminta informasi saldo, progres tabungan, dan riwayat setoran terverifikasi melalui CS QURMA. Apabila terdapat transaksi yang belum tercatat atau informasi yang tidak sesuai, peserta dapat menghubungi CS QURMA untuk klarifikasi.",
          },
          {
            text: "Nominal pada fitur simulasi tabungan di website merupakan perkiraan perencanaan, bukan jadwal tagihan yang bersifat wajib. Peserta diperbolehkan melakukan setoran dalam jumlah lebih besar atau melunasi lebih awal.",
          },
          {
            text: "Tabungan Qurban merupakan penitipan dana untuk persiapan pelaksanaan ibadah qurban, bukan produk pinjaman ataupun investasi. Tidak terdapat bunga, imbal hasil, maupun denda keterlambatan setoran.",
          },
          {
            text: "Tabungan dinyatakan lunas apabila seluruh setoran yang telah diverifikasi mencapai harga paket qurban yang dipilih.",
          },
        ],
      },

      {
        id: "pembatalan",
        title: "Perubahan Paket, Pembatalan, dan Pengalihan Saldo",
        items: [
          {
            term: "Perubahan Paket Qurban.",
            text: "Peserta dapat mengajukan perubahan ke paket qurban dengan harga lebih tinggi melalui CS QURMA. CS QURMA akan memberikan informasi harga paket baru serta jumlah tambahan dana yang perlu disetorkan berdasarkan saldo terverifikasi. Perubahan paket dicatat setelah peserta memberikan konfirmasi. Ketentuan batas akhir pelunasan tetap berlaku.",
          },
          {
            term: "Pengajuan Pembatalan Tabungan.",
            text: `Peserta dapat mengajukan pembatalan Tabungan Qurban melalui WhatsApp resmi CS QURMA paling lambat ${DEADLINE_AT}. Tanggal dan waktu diterimanya permohonan melalui kanal resmi menjadi acuan dalam menentukan apakah pengajuan dilakukan sebelum batas waktu.`,
          },
          {
            term: "Pengembalian Dana (Refund).",
            text: `Penyelenggara akan melakukan pemeriksaan terhadap identitas peserta, riwayat transaksi, dan saldo tabungan sebelum menyetujui permohonan pembatalan. Apabila pengajuan memenuhi ketentuan dan disetujui, ${refundPercent}% saldo terverifikasi dikembalikan tanpa potongan biaya, paling lambat ${refundWorkingDays} hari kerja setelah tanggal persetujuan pembatalan.`,
          },
          {
            term: "Ketentuan Batas Pembatalan.",
            text: "Permohonan yang diajukan sebelum batas waktu tetap dapat diproses meskipun pemeriksaan dan persetujuannya selesai setelah batas tersebut. Pengajuan pembatalan yang diterima setelah batas waktu tidak memperoleh fasilitas refund berdasarkan ketentuan pembatalan program. Penanganan kesalahan transaksi atau kewajiban hukum yang berlaku dilakukan secara terpisah.",
          },
          {
            term: "Tabungan Belum Lunas pada Batas Waktu.",
            text: "Apabila hingga batas akhir pelunasan saldo terverifikasi masih lebih kecil daripada harga paket, peserta dinyatakan belum memenuhi persyaratan pembayaran untuk pelaksanaan qurban satu domba melalui paket tersebut.",
          },
          {
            term: `Pengalihan Saldo menjadi ${unpaidTransferProgram}.`,
            text: `Berdasarkan persetujuan khusus yang diberikan peserta saat pendaftaran, saldo terverifikasi yang belum mencapai pelunasan pada batas waktu dialihkan menjadi ${unpaidTransferProgram}. Pengalihan saldo tersebut merupakan kontribusi sedekah untuk pengadaan atau penyaluran daging dan tidak dianggap sebagai pelaksanaan ibadah qurban satu domba atas nama mudhohi.`,
          },
          {
            text: "Pengalihan saldo hanya dapat dilakukan setelah tim Finance memverifikasi dana yang tersedia dan Penyelenggara memastikan bukti persetujuan khusus peserta telah tercatat. Apabila bukti persetujuan tidak tersedia, terdapat ketidaksesuaian data, atau ditemukan permasalahan transaksi, pengalihan saldo tidak dilakukan secara otomatis dan harus diklarifikasi terlebih dahulu kepada peserta.",
          },
        ],
      },
      {
        id: "pelaksanaan",
        title: "Pelaksanaan Qurban dan Laporan",
        items: [
          {
            text: "Setelah seluruh dana paket dinyatakan lunas dan diverifikasi, Tim Program JLF bersama mitra terkait akan melaksanakan proses pengadaan, pemeriksaan, penyembelihan, serta penyaluran daging qurban.",
          },
          {
            text: `Penyembelihan dilaksanakan pada Hari Raya Iduladha ${PROGRAM.hijriLabel} atau hari-hari tasyrik sesuai ketentuan syariat Islam.`,
          },
          {
            text: "Melalui persetujuan terhadap program, mudhohi memberikan kuasa (wakalah/taukil) kepada Penyelenggara untuk mengurus proses pengadaan, penyembelihan, serta pembagian daging qurban sesuai ketentuan yang berlaku.",
          },
          {
            text: "Nama pihak yang melaksanakan ibadah qurban (shohibul qurban) akan dicatat berdasarkan data pendaftaran dan disebutkan oleh petugas pelaksana sesuai prosedur penyembelihan yang diterapkan.",
          },
          {
            text: "Mudhohi dapat mengajukan permintaan bagian daging qurban apabila lokasi pelaksanaan berada di wilayah Bandung yang telah ditetapkan oleh Penyelenggara. Ketersediaan dan mekanisme pengambilan atau penerimaan daging dikonfirmasi melalui CS QURMA.",
          },
          {
            text: "Penyaluran daging qurban dilaksanakan bersama mitra lokal dan diprioritaskan kepada masyarakat yang membutuhkan, terutama di wilayah dengan keterbatasan akses terhadap pembagian daging qurban.",
          },
          {
            text: "Penetapan lokasi dan penerima manfaat dilakukan oleh Tim Program berdasarkan hasil pemetaan dan asesmen kebutuhan. Informasi lokasi dan jadwal pelaksanaan akan disampaikan kepada mudhohi melalui kanal resmi menjelang hari penyembelihan.",
          },
          {
            text: "Setelah pelaksanaan qurban, Penyelenggara menyediakan Shohibul Report sebagai bentuk pertanggungjawaban kepada mudhohi.",
          },
          {
            text: `Shohibul Report disampaikan melalui WhatsApp resmi CS QURMA paling lambat H+3 setelah Iduladha ${PROGRAM.year}. Laporan memuat informasi dan dokumentasi pelaksanaan yang tersedia serta telah diverifikasi oleh Tim Program JLF.`,
          },
        ],
      },
      {
        id: "privasi",
        title: "Privasi, Komunikasi, dan Ketentuan Lain",
        items: [
          {
            term: "Pengelolaan Data Pribadi.",
            text: "Penyelenggara mengumpulkan dan mengelola data yang diperlukan untuk pelaksanaan program, meliputi nama, nomor WhatsApp, alamat email, pilihan paket, data mudhohi, serta riwayat setoran dan transaksi. Data digunakan untuk proses administrasi, komunikasi, pengelolaan tabungan, pelaksanaan qurban, dan penyusunan laporan pertanggungjawaban.",
          },
          {
            term: "Pelindungan Data Pribadi.",
            text: "Penyelenggara berkomitmen menjaga kerahasiaan dan keamanan data pribadi peserta sesuai ketentuan peraturan perundang-undangan yang berlaku, termasuk Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi. Data pribadi tidak dijual atau dibagikan kepada pihak yang tidak berkepentingan, kecuali apabila diwajibkan berdasarkan ketentuan hukum.",
          },
          {
            term: "Hak Peserta atas Data Pribadi.",
            text: "Peserta dapat mengajukan permohonan akses, perbaikan, atau penghapusan data pribadi melalui CS QURMA. Penyimpanan dan penghapusan data tetap memperhatikan kewajiban Penyelenggara dalam pencatatan transaksi, pelaporan keuangan, dan ketentuan hukum yang berlaku.",
          },
          {
            term: "Komunikasi Resmi.",
            text: `Informasi dan komunikasi resmi program dilakukan melalui website ${PROGRAM.name} serta kontak WhatsApp CS QURMA yang tercantum pada website. Petugas Penyelenggara tidak pernah meminta PIN, kode OTP, ${websiteRegistration ? "kata sandi, " : ""}atau informasi rahasia lainnya kepada peserta melalui WhatsApp, telepon, maupun email. Peserta diimbau berhati-hati terhadap pihak yang mengatasnamakan QURMA melalui kanal komunikasi tidak resmi.`,
          },
          {
            term: "Keadaan di Luar Kendali Penyelenggara.",
            text: "Dalam hal terjadi keadaan di luar kendali Penyelenggara, termasuk bencana alam, wabah penyakit hewan, kebijakan pemerintah, atau keadaan lain yang memengaruhi pelaksanaan program, jadwal maupun mekanisme pelaksanaan dapat mengalami penyesuaian. Penyelenggara akan menyampaikan informasi kepada peserta sesegera mungkin, termasuk penjelasan mengenai penyesuaian dan alternatif penyelesaian yang tersedia.",
          },
          {
            term: "Perubahan Syarat & Ketentuan.",
            text: "Penyelenggara dapat melakukan perubahan atau penyempurnaan terhadap Syarat & Ketentuan program. Setiap pembaruan akan diumumkan melalui website resmi QURMA dan tidak diberlakukan secara surut terhadap setoran atau transaksi yang telah tercatat berdasarkan ketentuan sebelumnya.",
          },
          {
            term: "Pengaduan dan Penyelesaian Perselisihan.",
            text: `Pertanyaan, keberatan, atau pengaduan terkait pelaksanaan program dapat disampaikan melalui WhatsApp resmi CS QURMA atau email ${contact.email}. Apabila terjadi perselisihan antara peserta dan Penyelenggara, penyelesaian diupayakan terlebih dahulu melalui musyawarah untuk mencapai kesepakatan.`,
          },
        ],
      },
    ],
    organizer: {
      title: "Identitas Penyelenggara",
      name: `${legalName} (${name})`,
      addressLines: contact.address.lines,
      mapsUrl: contact.address.mapsUrl,
      email: contact.email,
      website: {
        label: contact.website.replace(/^https?:\/\//, ""),
        href: contact.website,
      },
    },
  };
}
