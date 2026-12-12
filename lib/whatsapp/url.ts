import { env } from "@/config/env";

export function buildWhatsappUrl(message?: string): string {
  const base = `https://wa.me/${env.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
