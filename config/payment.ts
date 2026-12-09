export const PAYMENT_CHANNELS = {
  bsi: {
    label: "Transfer BSI",
    bankName: "Bank Syariah Indonesia",
    accountNumber: "2422420005",
    accountName: "YAYASAN JALAN LANGIT PEDULI",
  },
  qris: {
    label: "QRIS JLF",
    merchantName: "JALAN LANGIT PEDULI",
    nmid: "ID2023283477941",
    imageSrc: "/images/payment/qris-jlf.png",
    downloadName: "QRIS-Jalan-Langit-Foundation.png",
  },
} as const;

export type PaymentMethod = keyof typeof PAYMENT_CHANNELS;
export const PAYMENT_METHODS = [
  "bsi",
  "qris",
] as const satisfies readonly PaymentMethod[];

export const PROOF_UPLOAD = {
  maxBytes: 5 * 1024 * 1024,
  maxLabel: "5 MB",
  mimeTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  accept: "image/jpeg,image/png,image/webp,application/pdf",
  formatLabel: "JPG, PNG, WEBP, atau PDF",
} as const;
