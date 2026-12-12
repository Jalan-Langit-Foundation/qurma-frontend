import { ArrowUpRight } from "lucide-react";
import { WhatsappLink } from "@/components/layout";
import { buttonClassName } from "@/components/ui/button-styles";
import type { MemberMessageDetails } from "@/lib/whatsapp/member-details";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { formatRupiah } from "@/lib/format";
import type { UpgradeSuggestion } from "../lib/types";

export function UpgradeSuggestionCard({
  suggestion,
  member,
}: {
  suggestion: UpgradeSuggestion;
  member: MemberMessageDetails;
}) {
  const additional = formatRupiah(suggestion.additionalAmount);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-brand-line bg-brand-soft p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-heading text-base font-semibold text-brand-ink">
          Naik ke {suggestion.to.name}?
        </p>
        <p className="mt-1 text-sm text-brand-ink-soft">
          Dari {suggestion.from.name}, tambahannya {additional}. Sisa setoran
          dihitung ulang oleh CS QURMA.
        </p>
      </div>
      <WhatsappLink
        message={WHATSAPP_MESSAGES.upgradeRequest(member, {
          fromPackage: suggestion.from.name,
          toPackage: suggestion.to.name,
          additionalAmount: additional,
        })}
        className={buttonClassName({
          variant: "primary",
          size: "pill",
          className: "shrink-0",
        })}
      >
        Ajukan ke CS QURMA
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </WhatsappLink>
    </div>
  );
}
