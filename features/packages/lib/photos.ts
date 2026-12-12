import type { StaticImageData } from "next/image";
import dombaMedium from "@/public/images/programs/qurban/domba-medium.webp";
import dombaPremium from "@/public/images/programs/qurban/domba-premium.webp";
import dombaStandar from "@/public/images/programs/qurban/domba-standar.webp";
import type { PackageId } from "./types";

export interface PackagePhoto {
  src: StaticImageData;
  alt: string;
}

export const PACKAGE_PHOTOS: Record<PackageId, PackagePhoto> = {
  standar: {
    src: dombaStandar,
    alt: "Domba putih kategori bobot 20–25 kg berdiri di kandang peternak mitra",
  },
  medium: {
    src: dombaMedium,
    alt: "Domba berbulu cokelat muda kategori bobot 26–29 kg di kandang peternak mitra",
  },
  premium: {
    src: dombaPremium,
    alt: "Domba berbulu tebal kategori bobot 30–35 kg di kandang peternak mitra",
  },
};
