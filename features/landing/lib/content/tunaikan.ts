import type { StaticImageData } from "next/image";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { buildWhatsappUrl } from "@/lib/whatsapp/url";
import {
  formatWeightRange,
  PACKAGE_PHOTOS,
  type QurbanPackage,
} from "@/features/packages";
import { formatRupiah } from "@/lib/format";

export interface DombaOption {
  id: string;
  name: string;
  badge: string;
  weightLabel: string;
  priceLabel: string;
  photo: { src: StaticImageData; alt: string };
  whatsappUrl: string;
}

interface TunaikanStep {
  title: string;
  description: string;
}

export const buildDombaOptions = (
  packages: readonly QurbanPackage[],
): DombaOption[] =>
  packages.map((pkg) => {
    const { name } = pkg;
    const weight = formatWeightRange(pkg);
    const price = formatRupiah(pkg.target);

    return {
      id: pkg.id,
      name,
      badge: pkg.note,
      weightLabel: `Target bobot ${weight}`,
      priceLabel: price,
      photo: PACKAGE_PHOTOS[pkg.id],
      whatsappUrl: buildWhatsappUrl(
        WHATSAPP_MESSAGES.fullPayment({ packageName: name, weight, price }),
      ),
    };
  });

export const TUNAIKAN_CONTENT = {
  label: "Bayar penuh",
  title: "Tunaikan Qurbanmu",
  tagline: "Qurbanmu, kebahagiaan bagi sesama.",
  intro:
    "Pilih satu ekor domba sesuai kemampuan, lalu konsultasikan dengan CS QURMA untuk pembayaran penuh.",
  paragraphs: [
    "Berqurban dapat dipersiapkan sesuai kemampuan. Bersama QURMA (Qurban Untuk Sesama), wujudkan niat ibadahmu melalui pilihan paket domba dengan tetap mengutamakan kesehatan dan kelayakan hewan sesuai syariat.",
    "Pilih satu ekor domba sesuai kebutuhan dan tunaikan pembayarannya. Jalan Langit Foundation akan membantu proses pengadaan, penyembelihan, hingga penyaluran manfaat qurban kepada masyarakat di wilayah yang membutuhkan.",
  ],
  optionsLabel: "Pilihan domba",
  priceUnit: "/ ekor",
  photoNote: "Contoh domba di kategori ini",
  ctaLabel: "Konsultasi",
  footnote:
    "Foto merupakan dokumentasi asli domba di peternak mitra sesuai kategori bobot, bukan hewan yang pasti diterima. Harga dan ketersediaan domba dikonfirmasi oleh CS QURMA sebelum pembayaran. Bobot hidup domba disesuaikan dengan rentang bobot paket yang dipilih.",
  aboutLabel: "Tentang Tunaikan Qurbanmu",
  stepsLabel: "Langkahnya",
  steps: [
    {
      title: "Pilih domba",
      description: "Tentukan Domba Standar, Medium, atau Premium.",
    },
    {
      title: "Konsultasi CS",
      description:
        "WhatsApp terbuka dengan pesan berisi domba pilihanmu, tinggal kirim.",
    },
    {
      title: "Konfirmasi & bayar",
      description:
        "CS mengonfirmasi produk dan memberi instruksi pembayaran resmi.",
    },
  ] satisfies TunaikanStep[],
} as const;
