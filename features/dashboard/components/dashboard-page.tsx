import "server-only";
import * as React from "react";
import { MemberContainer } from "@/components/layout";
import { FormAlert } from "@/components/ui/form-alert";
import { findPendingTopup } from "@/features/payments";
import { getPaymentSubmissions } from "@/features/payments/server";
import { getExecutionNote } from "@/features/fulfillment/server";
import { getProgram, getEnrollmentWindow } from "@/features/program/server";
import { getSavingLedger } from "@/features/savings/server";
import { buildDashboardView, getFirstName } from "../lib/dashboard-view";
import { loadDashboard } from "../lib/load-dashboard";
import { DashboardGreeting } from "./dashboard-greeting";
import { DepositCtaCard } from "./deposit-cta-card";
import { DepositPlanCard } from "./deposit-plan-card";
import { EmptySavingState } from "./empty-saving-state";
import { JourneyCard } from "./journey-card";
import { LastDepositCard } from "./last-deposit-card";
import { MyPackageCard } from "./my-package-card";
import { PaymentHistoryCard } from "./payment-history-card";
import { ProgressGaugeCard } from "./progress-gauge-card";

/**
 * Halaman /dashboard (Ringkasan). Jadwal setoran dan perbandingan paket
 * punya halaman sendiri: /tabungan/jadwal dan /tabungan/paket.
 */
export async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ setoran?: string | string[] }>;
}) {
  const [{ user, saving }, { packages }, params] = await Promise.all([
    loadDashboard(),
    getProgram(),
    searchParams,
  ]);
  /** ID Transaksi yang baru saja diajukan dari halaman Tambah Setoran */
  const submittedCode =
    typeof params.setoran === "string" ? params.setoran : null;

  if (!saving) {
    const enrollment = await getEnrollmentWindow();
    return (
      <MemberContainer>
        <DashboardGreeting
          firstName={getFirstName(user.name)}
          subtitle="Selamat datang di area penabung QURMA."
        />
        <div className="mt-8">
          <EmptySavingState packages={packages} enrollment={enrollment} />
        </div>
      </MemberContainer>
    );
  }

  const [ledger, executionNote, submissions] = await Promise.all([
    getSavingLedger(saving.id),
    getExecutionNote(saving),
    getPaymentSubmissions(saving.id),
  ]);
  const view = buildDashboardView(
    saving,
    ledger,
    user,
    packages,
    executionNote,
    submissions,
  );

  const depositCta = view.cta.icon === "deposit" ? view.cta : null;
  const pendingTopup = findPendingTopup(submissions);
  const justSubmitted =
    submittedCode !== null &&
    view.payments.items.some((item) => item.code === submittedCode);

  return (
    <MemberContainer>
      <DashboardGreeting
        firstName={view.firstName}
        subtitle={view.subtitle}
        cta={depositCta ? undefined : view.cta}
        chips={view.chips}
      />

      {justSubmitted && (
        <div className="mt-6">
          <FormAlert
            variant="success"
            title="Pengajuan setoran tersimpan"
            message={`ID Transaksi ${submittedCode}. Saldo bertambah setelah Finance memverifikasi dana.`}
          />
        </div>
      )}

      {depositCta && (
        <div className="mt-6">
          <DepositCtaCard cta={depositCta} pendingTopup={pendingTopup} />
        </div>
      )}

      {/* Urutan kartu: ponsel → progres dulu; desktop → paket di kolom kiri. */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <MyPackageCard
          data={view.package}
          className="order-5 md:col-span-2 lg:order-1 lg:col-span-1 lg:row-span-2"
        />
        <DepositPlanCard data={view.plan} className="order-2 lg:order-2" />
        <ProgressGaugeCard data={view.gauge} className="order-1 lg:order-3" />
        <LastDepositCard
          data={view.lastDeposit}
          className="order-4 md:order-3 lg:order-4"
        />
        <JourneyCard
          data={view.journey}
          savingId={saving.id}
          className="order-3 md:order-4 lg:order-5"
        />
        <PaymentHistoryCard
          data={view.payments}
          highlightCode={justSubmitted ? submittedCode : null}
          className="order-6 md:col-span-2 lg:col-span-3"
        />
      </div>
    </MemberContainer>
  );
}
