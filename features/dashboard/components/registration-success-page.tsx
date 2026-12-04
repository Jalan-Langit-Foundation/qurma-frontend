import "server-only";
import * as React from "react";
import { redirect } from "next/navigation";
import { LayoutDashboard, MessageCircle } from "lucide-react";
import { MemberContainer, PageHeader, WhatsappLink } from "@/components/layout";
import { BentoCard } from "@/components/ui/bento-card";
import { Button } from "@/components/ui/button";
import { buttonClassName } from "@/components/ui/button-styles";
import { ROUTES } from "@/config/navigation";
import { loadDashboard } from "../lib/load-dashboard";
import { buildRegistrationSuccessView } from "../lib/registration-success";
import { ParticipantIdCard } from "./participant-id-card";

export async function RegistrationSuccessPage() {
  const { user, saving } = await loadDashboard();
  if (!saving) redirect(ROUTES.newSaving);

  const view = buildRegistrationSuccessView(saving, user);

  return (
    <MemberContainer>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 pb-10">
        <PageHeader
          eyebrow="Pendaftaran Berhasil"
          title="Tabungan qurban Anda sudah dibuat"
          description="Simpan ID Peserta di bawah. ID ini dipakai untuk mencatat setiap setoran Anda."
        />

        <ParticipantIdCard participantId={view.participantId} />

        <BentoCard title="Ringkasan order">
          <dl className="divide-y divide-slate-100">
            {view.summary.map(({ label, value }) => (
              <div
                key={label}
                className="flex items-start justify-between gap-4 py-3"
              >
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="text-right font-heading text-sm font-semibold text-ink">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </BentoCard>

        <BentoCard title="Langkah berikutnya">
          <ol className="space-y-3">
            {view.steps.map((step, index) => (
              <li key={step} className="flex items-start gap-3 text-sm">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft font-heading text-xs font-semibold text-brand-strong"
                >
                  {index + 1}
                </span>
                <span className="pt-0.5 text-body">{step}</span>
              </li>
            ))}
          </ol>
        </BentoCard>

        <div className="flex flex-col gap-3 sm:flex-row">
          <WhatsappLink
            message={view.depositMessage}
            className={buttonClassName({
              variant: "primary",
              size: "lg",
              className: "w-full sm:w-auto",
            })}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Konfirmasi Setoran via WhatsApp
          </WhatsappLink>
          <Button
            href={ROUTES.dashboard}
            variant="outline"
            size="lg"
            className="w-full sm:w-auto"
            leftIcon={
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            }
          >
            Ke Dashboard
          </Button>
        </div>
      </div>
    </MemberContainer>
  );
}
