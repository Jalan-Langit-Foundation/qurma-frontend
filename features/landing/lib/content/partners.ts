import type { StaticImageData } from "next/image";
import bsHoney from "@/public/images/partners/bs-honey.png";
import craiser from "@/public/images/partners/craiser.png";
import genbbm from "@/public/images/partners/genbbm.png";
import indonesiaSehatBahagia from "@/public/images/partners/indonesia-sehat-bahagia.png";
import masjidRunners from "@/public/images/partners/masjid-runners.png";

export interface Partner {
  id: string;
  name: string;
  logo: StaticImageData;
  shape: "wide" | "square";
}

export const PARTNERS_CONTENT = {
  label: "Mitra Kolaborasi",
  headline: { line1: "Bersama Mitra,", line2: "Menjangkau Lebih Luas." },
  description:
    "Kolaborasi menjadi bagian penting dalam memperluas jangkauan manfaat QURMA.",
  partners: [
    { id: "bs-honey", name: "BS Honey", logo: bsHoney, shape: "square" },
    {
      id: "craiser",
      name: "Craiser Global Solution",
      logo: craiser,
      shape: "wide",
    },
    { id: "genbbm", name: "GENBBM", logo: genbbm, shape: "wide" },
    {
      id: "indonesia-sehat-bahagia",
      name: "Indonesia Sehat Bahagia",
      logo: indonesiaSehatBahagia,
      shape: "square",
    },
    {
      id: "masjid-runners",
      name: "Masjid Runners",
      logo: masjidRunners,
      shape: "square",
    },
  ] satisfies Partner[],
} as const;
