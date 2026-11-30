import type { StaticImageData } from "next/image";
import daudPhoto from "@/public/images/testimonials/daud.webp";
import nugrahPriyanaPhoto from "@/public/images/testimonials/nugrah-priyana.webp";

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  detail: string;
  photo: StaticImageData | null;
  consentRef: string | null;
}

export function isPublishable(item: Testimonial): boolean {
  return Boolean(item.consentRef?.trim());
}

export const TESTIMONIALS_CONTENT = {
  label: "Testimoni",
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
