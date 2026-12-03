import type { StaticImageData } from "next/image";
import daudPhoto from "@/public/images/testimonials/daud.webp";
import nugrahPriyanaPhoto from "@/public/images/testimonials/nugrah-priyana.webp";

export interface Testimonial {
  id: string;
  /** Kutipan ASLI, tanpa disunting maknanya (Brief M.3) */
  quote: string;
  /** Nama sesuai izin */
  name: string;
  /** Asal narasumber (desa, kecamatan, kabupaten) */
  detail: string;
  /** Foto hanya bila benar-benar terkait dan diizinkan */
  photo: StaticImageData | null;
  /**
   * Catatan internal bukti izin publikasi (rekaman/formulir/pesan tertulis,
   * siapa & kapan). Tidak ditampilkan. Selama null, kartu TIDAK tampil
   * walau flag testimoni dinyalakan.
   */
  consentRef: string | null;
}

/** Kartu hanya boleh tampil bila bukti izin publikasinya tercatat. */
export function isPublishable(item: Testimonial): boolean {
  return Boolean(item.consentRef?.trim());
}

/**
 * Testimoni (Brief Revisi V1.1, bagian M). Kartu statis, tanpa carousel.
 * Sumber: LP Scalev QURMA 2027 (arahan tim, 29 Nov 2026). Kutipan ditulis
 * apa adanya; "2‑3" memakai tanda hubung tak terputus (U+2011) agar tidak
 * terpecah di dua baris.
 * Section tampil otomatis bila minimal satu kartu sudah punya consentRef
 * (tanpa flag env). DILARANG mengarang atau mengubah makna kutipan.
 */
export const TESTIMONIALS_CONTENT = {
  label: "Testimoni dari lapangan",
  headline: { line1: "Ketika Qurban Belum", line2: "Rutin Sampai ke Desa." },
  description:
    "Kesaksian warga dari wilayah dengan akses pembagian daging qurban yang masih terbatas.",
  items: [
    {
      id: "nugrah-priyana",
      quote:
        "2 tahun yang lalu di desa kami bahkan tidak ada sama sekali yang berqurban, kami hanya menerima kebaikan dari desa tetangga untuk dibagikan kepada warga yang membutuhkan.",
      name: "Ustadz Nugrah Priyana",
      detail: "Warga Desa Margaluyu, Pangalengan, Kab. Bandung",
      photo: nugrahPriyanaPhoto,
      consentRef:
        "Izin publikasi dikonfirmasi tim QURMA (sumber: LP Scalev QURMA 2027), 29 Nov 2026",
    },
    {
      id: "daud",
      quote:
        "Selama saya disini sudah 15 tahun, yang menitipkan qurban untuk dibagikan hanya 2‑3 kali saja dari warga sini.",
      name: "Ustadz Daud",
      detail: "Warga Desa Cukanggenteng, Pasirjambu, Kab. Bandung",
      photo: daudPhoto,
      consentRef:
        "Izin publikasi dikonfirmasi tim QURMA (sumber: LP Scalev QURMA 2027), 29 Nov 2026",
    },
  ] satisfies Testimonial[],
} as const;
