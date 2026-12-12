import type { MemberMessageDetails } from "@/lib/whatsapp/member-details";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { buildWhatsappUrl } from "@/lib/whatsapp/url";
import type { UpgradeSuggestion } from "@/features/dashboard/lib/types";
import type { PackageId } from "@/features/packages";
import { formatRupiah } from "@/lib/format";

export interface UpgradePromo {
  toPackageId: PackageId | null;
  fromName: string;
  fromPrice: number;
  toName: string;
  toPrice: number;
  additionalAmount: number;
  whatsappHref: string;
}

export function toUpgradePromo(
  suggestion: UpgradeSuggestion,
  member: MemberMessageDetails,
): UpgradePromo {
  return {
    toPackageId: suggestion.to.packageId,
    fromName: suggestion.from.name,
    fromPrice: suggestion.from.price,
    toName: suggestion.to.name,
    toPrice: suggestion.to.price,
    additionalAmount: suggestion.additionalAmount,
    whatsappHref: buildWhatsappUrl(
      WHATSAPP_MESSAGES.upgradeRequest(member, {
        fromPackage: suggestion.from.name,
        toPackage: suggestion.to.name,
        additionalAmount: formatRupiah(suggestion.additionalAmount),
      }),
    ),
  };
}
