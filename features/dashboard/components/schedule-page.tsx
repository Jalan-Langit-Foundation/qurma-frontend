import "server-only";
import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MemberContainer, PageHeader } from "@/components/layout";
import { getProgram } from "@/features/program/server";
import { DepositRecords, DepositTable } from "@/features/savings";
import { getSavingLedger } from "@/features/savings/server";
import { buildDashboardView } from "../lib/dashboard-view";
import { DEPOSIT_HISTORY, PAYMENT_HISTORY } from "../lib/history-copy";
import { loadDashboard } from "../lib/load-dashboard";
import { CtaButton } from "./dashboard-greeting";
import { DepositPlanCard } from "./deposit-plan-card";
import { LastDepositCard } from "./last-deposit-card";
import { NoSavingNotice } from "./no-saving-notice";

const HEADER = {
  eyebrow: "Tabungan",
  title: "Jadwal Setoran",
  description:
    "Jadwal ini simulasi perencanaan, bukan tagihan. Setoran tercatat setelah diverifikasi Finance.",
} as const;

/** Halaman /tabungan/jadwal: rencana, jadwal per bulan, dan Riwayat Setoran. */
export async function SchedulePage() {
  const [{ user, saving }, { packages }] = await Promise.all([
    loadDashboard(),
    getProgram(),
  ]);

  if (!saving) {
    return (
      <MemberContainer>
        <div className="flex flex-col gap-6">
          <PageHeader {...HEADER} />
          <NoSavingNotice text="Jadwal setoran tampil di sini setelah tabungan Anda didaftarkan." />
        </div>
      </MemberContainer>
    );
  }

  const ledger = await getSavingLedger(saving.id);
  const view = buildDashboardView(saving, ledger, user, packages);

  return (
    <MemberContainer>
      <div className="flex flex-col gap-6">
        <PageHeader {...HEADER} actions={<CtaButton cta={view.cta} />} />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <DepositPlanCard data={view.plan} showScheduleLink={false} />
          <LastDepositCard data={view.lastDeposit} />
        </div>

        {ledger ? (
          <>
            <section aria-labelledby="jadwal-bulanan" className="space-y-4">
              <h2
                id="jadwal-bulanan"
                className="font-heading text-xl font-semibold text-ink"
              >
                Jadwal per bulan
              </h2>
              <DepositTable installments={ledger.installments} />
            </section>
            <section
              id={DEPOSIT_HISTORY.anchor}
              aria-labelledby="riwayat-setoran-judul"
              className="scroll-mt-6 space-y-4"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                <div className="space-y-1">
                  <h2
                    id="riwayat-setoran-judul"
                    className="font-heading text-xl font-semibold text-ink"
                  >
                    {DEPOSIT_HISTORY.title}
                  </h2>
                  <p className="text-sm text-body">
                    {DEPOSIT_HISTORY.description}
                  </p>
                </div>
                <Link
                  href={PAYMENT_HISTORY.href}
                  className="inline-flex shrink-0 items-center gap-1 self-start rounded-full text-xs font-semibold text-brand-strong hover:underline focus-ring sm:self-auto"
                >
                  {PAYMENT_HISTORY.title}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <DepositRecords deposits={ledger.deposits} />
            </section>
          </>
        ) : (
          <p
            role="status"
            className="rounded-2xl bg-white p-5 text-sm text-body"
          >
            Jadwal setoran belum bisa dimuat. Coba muat ulang halaman beberapa
            saat lagi.
          </p>
        )}
      </div>
    </MemberContainer>
  );
}
