import type { StaticImageData } from "next/image";
import { PROGRAM } from "@/config/program";
import aftermovieThumbnail from "@/public/images/programs/qurban/jejak-kebaikan/aftermovie-qurma-2026.webp";
import pengadaanPhoto from "@/public/images/programs/qurban/jejak-kebaikan/pengadaan.webp";
import pelaksanaanPhoto from "@/public/images/programs/qurban/jejak-kebaikan/pelaksanaan.webp";
import penerimaPhoto from "@/public/images/programs/qurban/jejak-kebaikan/penerima.webp";
import penyaluranPhoto from "@/public/images/programs/qurban/jejak-kebaikan/penyaluran.webp";
import { DISTRIBUTION_SUMMARY } from "./distribution";

export type GalleryCategory =
  "pengadaan" | "pelaksanaan" | "penyaluran" | "penerima";

export interface GalleryPhoto {
  id: string;
  src: StaticImageData;
  category: GalleryCategory;
  /** Keterangan singkat yang tampil di foto */
  caption: string;
  alt: string;
}

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, string> = {
  pengadaan: "Pengadaan",
  pelaksanaan: "Pelaksanaan",
  penyaluran: "Penyaluran",
  penerima: "Penerima manfaat",
};

/**
 * Section "Jejak Kebaikan QURMA" (arahan tim, 2 Des 2026).
 * Urutan: pengantar → aftermovie → peta sebaran → galeri → testimoni.
 * Galeri ringkas: satu foto per tahap perjalanan qurban (pengadaan,
 * pelaksanaan, penyaluran, penerima manfaat). Sumber: dokumentasi QURMA 2026
 * dan foto kandang peternak mitra.
 */
export const STORIES_CONTENT = {
  label: "Cerita Program",
  headline: { line1: "Jejak Kebaikan", line2: "QURMA." },
  description:
    "Setiap qurban memiliki perjalanan. Dari niat baik para mudhohi, proses pengadaan hewan, hingga kebahagiaan keluarga yang menerima manfaatnya. Inilah sebagian cerita kebaikan yang telah hadir melalui QURMA.",

  video: {
    youtubeId: "s-VCtVOf8-s",
    title: `Aftermovie ${PROGRAM.previousName}`,
    playLabel: `Putar video Aftermovie ${PROGRAM.previousName}`,
    badge: `Aftermovie ${PROGRAM.previousName}`,
    thumbnail: aftermovieThumbnail,
    fallbackLabel: "Tonton di YouTube",
  },

  map: {
    label: "Sebaran penyaluran",
    title: `${DISTRIBUTION_SUMMARY.pointCount} titik penyaluran ${PROGRAM.previousName}`,
    description: `Daging qurban ${PROGRAM.previousName} disalurkan bersama mitra lokal di tiga kabupaten di Pulau Jawa.`,
    mapLabel: `Peta Pulau Jawa dengan ${DISTRIBUTION_SUMMARY.pointCount} titik penyaluran ${PROGRAM.previousName}`,
  },

  gallery: {
    label: "Galeri",
    title: "Dari pengadaan hingga penyaluran.",
    caption: `Dokumentasi ${PROGRAM.previousName} dan peternak mitra, Jalan Langit Foundation.`,
    photos: [
      {
        id: "pengadaan",
        src: pengadaanPhoto,
        category: "pengadaan",
        caption: "Domba dirawat di kandang peternak mitra",
        alt: "Sekelompok domba di dalam kandang panggung kayu milik peternak mitra",
      },
      {
        id: "pelaksanaan",
        src: pelaksanaanPhoto,
        category: "pelaksanaan",
        caption: "Relawan dan warga mengolah daging",
        alt: "Relawan berapron QURMA dan warga duduk bersama mengolah daging qurban",
      },
      {
        id: "penyaluran",
        src: penyaluranPhoto,
        category: "penyaluran",
        caption: "Paket diterima langsung oleh warga",
        alt: "Warga menggendong anak menerima kupon paket daging qurban dari relawan",
      },
      {
        id: "penerima",
        src: penerimaPhoto,
        category: "penerima",
        caption: "Senyum santri penerima manfaat",
        alt: "Santri putri tersenyum memegang kantong daging qurban QURMA",
      },
    ] satisfies GalleryPhoto[],
  },
} as const;
