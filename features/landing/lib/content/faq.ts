import type { AccordionItem } from "@/components/ui/accordion";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { buildWhatsappUrl } from "@/lib/whatsapp/url";
import { PROGRAM } from "@/config/program";
import { formatWeightRange, type QurbanPackage } from "@/features/packages";
import type { PaymentDeadline } from "@/features/program";
import { SAVINGS_POLICY, SAVINGS_PROGRAM } from "@/features/savings";
import { formatDaftar, formatRupiah } from "@/lib/format";
import { describeDistributionAreas } from "./distribution";

interface FaqGroup {
  id: string;
  label: string;
  items: AccordionItem[];
}

const sentences = (...parts: (string | null | false)[]) =>
  parts.filter(Boolean).join(" ");

const packageList = (packages: readonly QurbanPackage[]) =>
  formatDaftar(
    packages.map((pkg) => `${pkg.name} (${formatWeightRange(pkg)})`),
  );

const minDeposit = formatRupiah(SAVINGS_PROGRAM.minDepositAmount);
const previousLocations = describeDistributionAreas();

const cancellationAnswer = (deadline: string) =>
  `Bisa. Ajukan pembatalan ke CS QURMA paling lambat ${deadline} pukul ${SAVINGS_POLICY.cutoffTime}. Bila disetujui, saldo terverifikasi dikembalikan ${SAVINGS_POLICY.refundPercent}% tanpa potongan, paling lambat ${SAVINGS_POLICY.refundWorkingDays} hari kerja setelah persetujuan.`;

const unpaidAnswer = (deadline: string) =>
  `Jika tabungan belum lunas pada ${deadline}, saldo terverifikasi dialihkan menjadi ${SAVINGS_POLICY.unpaidTransferProgram} sesuai persetujuan khusus yang Anda centang saat pendaftaran. Pengalihan ini bukan pelaksanaan qurban satu domba atas nama Anda. Agar tidak terjadi, hubungi CS QURMA untuk menyusun ulang rencana setoran sebelum batas pelunasan.`;

/**
 * Jawaban seputar saldo & setoran mengikuti fitur yang benar-benar ada:
 * dashboard akun hanya tersedia bila pendaftaran website dibuka.
 */
const saldoAnswer = (memberArea: boolean) =>
  memberArea
    ? "Masuk ke akun QURMA. Di dashboard Ringkasan tampil saldo terverifikasi, progres tabungan, dan Riwayat Pembayaran, yaitu bukti yang Anda ajukan beserta statusnya: Menunggu Verifikasi, Perlu Klarifikasi, atau Terverifikasi. Saldo hanya bertambah setelah Finance memastikan dana masuk; dana tersebut tercatat di Riwayat Setoran pada halaman Jadwal. Ada pertanyaan? Tekan tombol WhatsApp di dashboard untuk menghubungi CS QURMA."
    : "Untuk tahap awal, informasi saldo dan status tabungan disampaikan CS QURMA melalui WhatsApp setelah setoran Anda diverifikasi tim Finance. Cukup kirim pesan ke CS dengan nama sesuai pendaftaran.";

const addDepositItem = (memberArea: boolean): AccordionItem[] =>
  memberArea
    ? [
        {
          id: "faq-tabungan-setor",
          question: "Bagaimana cara menambah setoran?",
          answer:
            "Di dashboard, tekan + Tambah Setoran, pilih Transfer BSI atau QRIS JLF, isi nominal, lalu unggah bukti pembayaran. Setelah tersimpan, WhatsApp CS QURMA terbuka berisi ID Transaksi Anda. Pengajuan berstatus Menunggu Verifikasi sampai Finance memastikan dana masuk.",
        },
      ]
    : [];

const buildGroups = (
  packages: readonly QurbanPackage[],
  paymentDeadline: PaymentDeadline,
  memberArea: boolean,
): FaqGroup[] => {
  const deadline = paymentDeadline.label;

  return [
    {
      id: "tunaikan",
      label: "Tunaikan Qurbanmu",
      items: [
        {
          id: "faq-tunaikan-apa",
          question: "Apa itu Tunaikan Qurbanmu?",
          answer:
            "Program bagi calon mudhohi yang memilih satu ekor domba dan melakukan pembayaran penuh melalui prosedur resmi QURMA.",
        },
        {
          id: "faq-tunaikan-beda",
          question: "Apa bedanya dengan Tabungan Qurban?",
          answer: `Tunaikan Qurbanmu dibayar penuh sekaligus. Tabungan Qurban dibayar bertahap dengan nominal dan waktu setoran yang fleksibel hingga lunas paling lambat ${deadline}. Pilihan domba dan harganya sama di kedua jalur.`,
        },
        {
          id: "faq-tunaikan-paket",
          question:
            "Apakah saya bisa memilih paket berdasarkan bobot dan harga?",
          answer: `Ya. Tersedia tiga pilihan domba sesuai target bobot dan harga paket yang diumumkan resmi oleh JLF: ${packageList(packages)}. Harganya tetap dan tidak naik hingga Iduladha ${PROGRAM.year}. Bobot hidup domba disesuaikan dengan rentang bobot pada paket yang dipilih.`,
        },
        {
          id: "faq-tunaikan-bayar",
          question: "Bagaimana pembayaran dan konfirmasinya?",
          answer:
            "Untuk tahap awal, calon mudhohi menghubungi CS QURMA melalui WhatsApp untuk konfirmasi paket, pendaftaran, instruksi pembayaran, dan konfirmasi setoran. Pembayaran tidak dilakukan di website.",
        },
      ],
    },
    {
      id: "tabungan",
      label: "Tabungan Qurban",
      items: [
        {
          id: "faq-tabungan-apa",
          question: `Apa itu ${PROGRAM.fullName}?`,
          answer: `Program untuk mempersiapkan dana qurban secara bertahap bersama Yayasan Jalan Langit Peduli menyambut Iduladha ${PROGRAM.periodLabel}. Tabungan ini adalah titipan dana untuk ibadah qurban, bukan pinjaman atau cicilan, tanpa bunga maupun denda.`,
        },
        {
          id: "faq-tabungan-wajib-bulanan",
          question: "Apakah saya wajib menyetor setiap bulan?",
          answer:
            "Tidak. Nominal dan waktu setoran fleksibel. Yang penting, total setoran mencapai harga paket sebelum batas pelunasan. Kalkulator dan rencana setoran hanya simulasi perencanaan, bukan jadwal tagihan, jadi tidak ada status terlambat bila Anda menyetor di luar saran.",
        },
        {
          id: "faq-tabungan-minimum",
          question: "Berapa minimum setoran?",
          answer: `Minimal ${minDeposit} per setoran. Setoran terakhir boleh kurang dari itu bila hanya untuk menutup sisa harga paket.`,
        },
        {
          id: "faq-tabungan-batas",
          question: "Kapan batas pelunasan tabungan?",
          answer: sentences(
            `Pelunasan paling lambat ${deadline}.`,
            paymentDeadline.note,
            "Batas ini memberi waktu bagi tim dan peternak mitra untuk menyiapkan hewan qurban Anda.",
          ),
        },
        {
          id: "faq-tabungan-saldo",
          question: "Bagaimana cara mengecek saldo tabungan?",
          answer: saldoAnswer(memberArea),
        },
        ...addDepositItem(memberArea),
        {
          id: "faq-tabungan-ganti-paket",
          question: "Apakah saya bisa mengganti pilihan paket domba?",
          answer:
            "Bisa, untuk pindah ke paket dengan harga lebih tinggi. Ajukan melalui CS QURMA; CS akan menyampaikan harga paket baru dan tambahan setoran berdasarkan saldo terverifikasi. Batas pelunasan tetap berlaku.",
        },
        {
          id: "faq-tabungan-batal",
          question: "Apakah tabungan bisa dibatalkan?",
          answer: cancellationAnswer(deadline),
        },
        {
          id: "faq-tabungan-tidak-lunas",
          question: "Apa yang terjadi bila tabungan tidak lunas?",
          answer: unpaidAnswer(deadline),
        },
      ],
    },
    {
      id: "pelaksanaan",
      label: "Hewan, lokasi & laporan",
      items: [
        {
          id: "faq-hewan-syarat",
          question: "Bagaimana QURMA memastikan hewan qurban memenuhi syarat?",
          answer:
            "Hewan disiapkan oleh peternak mitra dan memenuhi ketentuan syariat: sehat, cukup umur, dan tidak cacat. Kesehatan, usia, bobot, dan kelayakan hewan diperiksa Tim Program JLF bersama mitra ternak sebelum pelaksanaan. Mitra ternak mengupayakan bobot tambahan sebagai toleransi penyusutan selama pengiriman. Bila hewan sakit atau mati sebelum penyembelihan, Penyelenggara bersama mitra ternak mengupayakan penggantian dengan hewan lain yang memenuhi spesifikasi paket dan ketentuan syariat.",
        },
        {
          id: "faq-lokasi",
          question: "Di mana lokasi pelaksanaan qurban?",
          answer: `Penyembelihan dan penyaluran dilakukan di wilayah yang berbeda dari domisili mudhohi, diutamakan wilayah yang aksesnya terhadap daging qurban masih terbatas. Lokasi pelaksanaan QURMA ${PROGRAM.year} masih dalam tahap pemetaan bersama mitra lokal. Pada ${PROGRAM.previousName}, qurban disalurkan di ${previousLocations}. Lokasi dan jadwal pasti penyembelihan diinformasikan melalui WhatsApp menjelang hari pelaksanaan.`,
        },
        {
          id: "faq-bagian-daging",
          question: "Apakah saya bisa meminta bagian daging qurban?",
          answer:
            "Bisa, apabila titik pelaksanaan qurban berada di wilayah Bandung yang ditetapkan Penyelenggara. Ketersediaan titik tersebut dikonfirmasi melalui CS QURMA.",
        },
        {
          id: "faq-penerima",
          question: "Kepada siapa daging qurban disalurkan?",
          answer:
            "Daging qurban disalurkan bersama mitra lokal kepada masyarakat yang membutuhkan, terutama di wilayah yang jumlah hewan qurbannya masih terbatas dan distribusinya belum merata.",
        },
        {
          id: "faq-laporan",
          question: "Bagaimana dokumentasi dan pelaporannya?",
          answer: `Setelah qurban terlaksana, Anda menerima Shohibul Report berisi dokumentasi pelaksanaan yang tersedia dan telah diverifikasi Tim Program JLF. Laporan dikirim CS QURMA melalui WhatsApp paling lambat H+3 setelah Iduladha ${PROGRAM.year}, bukan siaran langsung saat kegiatan berlangsung.`,
        },
      ],
    },
  ];
};

export function buildFaqContent(
  packages: readonly QurbanPackage[],
  paymentDeadline: PaymentDeadline,
  /** Pendaftaran & dashboard akun website sudah dibuka */
  memberArea = false,
) {
  const groups = buildGroups(packages, paymentDeadline, memberArea);

  return {
    label: "FAQ",
    headline: "Yang sering ditanyakan.",
    description:
      "Jawaban singkat seputar dua cara berqurban, ketentuan tabungan, hingga laporan pelaksanaan.",
    groups,
    items: groups.flatMap((group) => group.items),
    contact: {
      prompt: "Pertanyaan Anda belum terjawab?",
      label: "Tanya CS QURMA",
      href: buildWhatsappUrl(WHATSAPP_MESSAGES.general),
    },
  } as const;
}
