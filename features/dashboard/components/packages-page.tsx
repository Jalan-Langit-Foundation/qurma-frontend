import "server-only";
import * as React from "react";
import { MessageCircle } from "lucide-react";
import { MemberContainer, PageHeader, WhatsappLink } from "@/components/layout";
import { buttonClassName } from "@/components/ui/button-styles";
import { toMemberMessageDetails } from "@/lib/whatsapp/member-details";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { PackageCompareList } from "@/features/packages";
import { getProgram } from "@/features/program/server";
import { isSavingPaidOff } from "@/features/savings";
import { buildPackageView } from "../lib/view/package-view";
import { loadDashboard } from "../lib/load-dashboard";
import { resolveUpgradeSuggestion } from "../lib/upgrade-offer";
import { MyPackageCard } from "./my-package-card";
import { UpgradeSuggestionCard } from "./upgrade-suggestion-card";

export async function PackagesPage() {
  const [{ user, saving, insights }, { packages }] = await Promise.all([
    loadDashboard(),
    getProgram(),
  ]);

  const member = toMemberMessageDetails(user, saving);
  const suggestion = resolveUpgradeSuggestion(saving, insights, packages);
  const packageView = saving
    ? buildPackageView(saving, packages, null, user.participantCode, user.name)
    : null;
  const paidOff = saving ? isSavingPaidOff(saving) : false;

  const description = !saving
    ? "Pilihan domba qurban beserta target bobot dan harganya."
    : paidOff
      ? "Alhamdulillah, tabungan Anda sudah lunas. Domba Anda sedang dipersiapkan peternak mitra."
      : "Ingin pindah paket? CS QURMA membantu menghitung ulang setoran Anda.";

  return (
    <MemberContainer>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Tabungan"
          title="Paket Qurban"
          description={description}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {packageView && (
            <MyPackageCard
              data={packageView}
              showPackagesLink={false}
              showPhoto
              className="lg:col-span-1"
            />
          )}
          <div
            className={
              packageView
                ? "flex flex-col gap-4 lg:col-span-2"
                : "flex flex-col gap-4 lg:col-span-3"
            }
          >
            {suggestion && (
              <UpgradeSuggestionCard suggestion={suggestion} member={member} />
            )}
            <PackageCompareList
              packages={packages}
              currentPackageId={saving?.packageId ?? null}
              showPhotos
              showDifference={!paidOff}
            />
            <p className="text-xs text-muted">
              Foto merupakan contoh domba sesuai kategori bobot. Domba Anda
              dipilih dan didokumentasikan oleh peternak mitra QURMA.
            </p>
            <WhatsappLink
              message={WHATSAPP_MESSAGES.memberQuestion(member)}
              className={buttonClassName({
                variant: "soft",
                size: "pill",
                className: "self-start",
              })}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {paidOff ? "Tanya CS QURMA" : "Tanya CS QURMA soal ganti paket"}
            </WhatsappLink>
          </div>
        </div>
      </div>
    </MemberContainer>
  );
}
