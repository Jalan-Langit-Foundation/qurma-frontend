import { toMemberMessageDetails } from "@/lib/whatsapp/member-details";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { buildWhatsappUrl } from "@/lib/whatsapp/url";
import { ROUTES } from "@/config/navigation";
import type { Saving } from "@/features/savings";

export interface DashboardMember {
  name: string;
  email: string;
  /** ID Peserta QURMA; ikut di pesan WhatsApp sebagai referensi CS */
  participantCode?: string | null;
}

export interface DashboardCta {
  label: string;
  href: string;
  external: boolean;
  icon: "deposit" | "track" | "chat";
}

export function buildSavingCta(
  saving: Pick<Saving, "id" | "packageName" | "mudhohiName" | "status">,
  member: DashboardMember,
): DashboardCta {
  const details = toMemberMessageDetails(member, saving);

  switch (saving.status) {
    case "active":
    case "overdue":
      return {
        label: "Tambah Setoran",
        href: ROUTES.addDeposit,
        external: false,
        icon: "deposit",
      };
    case "completed":
      return {
        label: "Lacak Persiapan",
        href: ROUTES.qurban(saving.id),
        external: false,
        icon: "track",
      };
    case "cancelled":
      return {
        label: "Chat CS QURMA",
        href: buildWhatsappUrl(WHATSAPP_MESSAGES.memberQuestion(details)),
        external: true,
        icon: "chat",
      };
  }
}

export function buildEmptyStateCta(enrollmentOpen: boolean): DashboardCta {
  return enrollmentOpen
    ? {
        label: "Mulai Tabungan",
        href: ROUTES.newSaving,
        external: false,
        icon: "deposit",
      }
    : {
        label: "Daftar via WhatsApp",
        href: buildWhatsappUrl(WHATSAPP_MESSAGES.general),
        external: true,
        icon: "chat",
      };
}
