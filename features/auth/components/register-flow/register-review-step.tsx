"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Select, type SelectOption } from "@/components/ui/select";
import {
  formatWeightRange,
  resolvePackage,
  usePackages,
} from "@/features/packages";
import { getPaymentDeadline, useProgramSchedule } from "@/features/program";
import {
  calculateDepositPlan,
  getStartMonthOptions,
  SAVINGS_POLICY,
  SAVINGS_PROGRAM,
  useCurrentYearMonth,
} from "@/features/savings";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { formatPhoneDisplay } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { registerOrderAction } from "../../actions";
import { useAuthParams } from "../../hooks/use-auth-params";
import { packageIdFromParams, registerStepHref } from "../../lib/register-flow";
import {
  availableDepositCounts,
  formatConsentTime,
  resolvePlannedCount,
} from "../../lib/register-review";
import { REGISTER_FIELDS } from "../../lib/schemas";
import { AuthCard } from "../auth-card";
import { AuthFieldset } from "../auth-fieldset";
import { useRegisterFlow } from "./register-flow-provider";
import { RegisterSteps } from "./register-steps";
import { useRegisterGuard } from "./use-register-guard";

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-heading font-semibold text-ink">
        {children}
      </dd>
    </div>
  );
}

const MIN_DEPOSIT = formatRupiah(SAVINGS_PROGRAM.minDepositAmount);

/** Langkah 3 dari 3: ringkasan sebelum akun & tabungan dibuat. */
export function RegisterReviewStep() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { next } = useAuthParams();
  const ready = useRegisterGuard("rekap", next);
  const flow = useRegisterFlow();
  const packages = usePackages();
  const schedule = useProgramSchedule();
  const currentMonth = useCurrentYearMonth();
  const { feedback, clearFeedback, run } = useActionFeedback();
  const [isPending, startTransition] = React.useTransition();

  if (!ready || !flow.account || !flow.consent) return null;
  const { account, consent } = flow;

  const selected = resolvePackage(
    packages,
    flow.packageId ?? packageIdFromParams(searchParams.get("paket"), next),
  );
  const paymentDeadline = getPaymentDeadline(schedule);
  const deadlineAt = `${paymentDeadline.isEstimate ? "±" : ""}${paymentDeadline.dateLabel} pukul ${SAVINGS_POLICY.cutoffTime}`;

  // Sebelum jam klien siap, anggap semua pilihan 2–6 kali tersedia
  const monthsLeft = currentMonth
    ? (getStartMonthOptions(currentMonth, schedule)[0]?.tenorMonths ?? 0)
    : Math.max(...SAVINGS_PROGRAM.depositCountOptions);
  const counts = availableDepositCounts(monthsLeft);
  const plannedCount = resolvePlannedCount(flow.depositCount, counts);
  const plan = plannedCount
    ? calculateDepositPlan(selected.target, plannedCount)
    : null;

  const packageOptions: SelectOption[] = packages.map((pkg) => ({
    value: pkg.id,
    label: pkg.name,
    description: `${formatWeightRange(pkg)} · ${formatRupiah(pkg.target)}`,
  }));

  const confirm = () => {
    if (!plannedCount) return;
    startTransition(() =>
      // Bila berhasil, action langsung mengarahkan ke dashboard
      run(
        () =>
          registerOrderAction({
            account,
            consent,
            packageId: selected.id,
            depositCount: plannedCount,
          }),
        {
          toFeedback: (failure) => {
            const accountErrors = Object.fromEntries(
              Object.entries(failure.fieldErrors ?? {}).filter(([field]) =>
                (REGISTER_FIELDS as readonly string[]).includes(field),
              ),
            );
            if (Object.keys(accountErrors).length > 0) {
              // Mis. email sudah terdaftar → perbaiki di langkah 1
              flow.returnWithAccountErrors(accountErrors);
              router.push(registerStepHref("data", next));
            }
            return { variant: "error", message: failure.message };
          },
        },
      ),
    );
  };

  return (
    <AuthCard
      mode="register"
      next={next}
      size="md"
      steps={<RegisterSteps current="rekap" />}
      title="Rekap order"
      description="Periksa kembali data dan pilihan paket Anda sebelum akun dibuat."
    >
      {feedback && (
        <FormAlert
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={clearFeedback}
        />
      )}

      <AuthFieldset legend="Identitas calon mudhohi">
        <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-canvas px-4 font-body text-sm">
          <Row label="Nama">{account.name}</Row>
          <Row label="Email">
            <span className="break-all">{account.email}</span>
          </Row>
          <Row label="WhatsApp">{formatPhoneDisplay(account.phone)}</Row>
        </dl>
        <Button
          href={registerStepHref("data", next)}
          variant="ghost"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
        >
          Ubah data
        </Button>
      </AuthFieldset>

      <div className="h-px bg-slate-100" />

      <AuthFieldset legend="Pilihan domba">
        <Select
          id="review-package"
          label="Paket domba"
          options={packageOptions}
          value={selected.id}
          onChange={flow.selectPackage}
          disabled={isPending}
          helperText="Mengikuti paket yang Anda pilih sebelumnya. Bisa diubah di sini."
        />
        <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-canvas px-4 font-body text-sm">
          <Row label="Harga paket">{formatRupiah(selected.target)}</Row>
          <Row label="Target bobot">{formatWeightRange(selected)}</Row>
          <Row label="Jenis pembayaran">Tabungan Qurban</Row>
          <Row label="Setoran minimum">{MIN_DEPOSIT} per setoran</Row>
          <Row label="Batas pelunasan">{deadlineAt}</Row>
        </dl>
      </AuthFieldset>

      <section
        aria-labelledby="rencana-tabungan"
        className="space-y-4 rounded-2xl border border-brand-line bg-brand-mist p-4 sm:p-5"
      >
        <div>
          <h2
            id="rencana-tabungan"
            className="font-heading text-base font-semibold text-brand-ink"
          >
            Rencana Tabunganmu
          </h2>
          <p className="mt-1 font-body text-xs leading-relaxed text-brand-ink-soft sm:text-sm">
            Saran perencanaan, bukan tagihan tetap. Nominal dan waktu setoran
            tetap fleksibel, minimal {MIN_DEPOSIT} per setoran.
          </p>
        </div>

        <fieldset>
          <legend className="mb-2 font-body text-sm font-medium text-ink">
            Rencana jumlah setoran
          </legend>
          <div className="grid grid-cols-5 gap-2">
            {counts.map((count) => {
              const active = count === plannedCount;
              return (
                <label
                  key={count}
                  className={cn(
                    "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border px-2 font-heading text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand",
                    active
                      ? "border-brand bg-brand text-white"
                      : "border-brand-line bg-white text-brand-ink hover:border-brand",
                  )}
                >
                  <input
                    type="radio"
                    name="deposit-count"
                    value={count}
                    checked={active}
                    onChange={() => flow.selectDepositCount(count)}
                    disabled={isPending}
                    className="sr-only"
                  />
                  {count}×
                </label>
              );
            })}
          </div>
        </fieldset>

        {plan && (
          <div className="rounded-xl bg-white p-4" aria-live="polite">
            <p className="font-body text-xs text-muted">Saran per setoran</p>
            <p className="mt-0.5 font-heading text-2xl font-bold text-ink">
              {formatRupiah(plan.depositAmount)}
            </p>
            <p className="mt-1 font-body text-xs text-body sm:text-sm">
              {plan.depositAmount === plan.lastAmount
                ? `${plan.depositCount} × ${formatRupiah(plan.depositAmount)}`
                : `${plan.depositCount - 1} × ${formatRupiah(plan.depositAmount)} + setoran terakhir ${formatRupiah(plan.lastAmount)}`}{" "}
              = {formatRupiah(selected.target)}
            </p>
          </div>
        )}
      </section>

      <AuthFieldset legend="Status persetujuan S&K">
        <ul className="space-y-2 font-body text-sm">
          {[
            "Syarat & Ketentuan Tabungan QURMA",
            "Pengalihan saldo belum lunas menjadi Sedekah Daging Qurban",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <span className="text-ink">
                {item}
                <span className="block text-xs text-muted">
                  Disetujui {formatConsentTime(consent.acceptedAt)} WIB ·
                  S&amp;K versi {formatTanggal(consent.termsVersion)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </AuthFieldset>

      <Button
        type="button"
        variant="primary"
        size="lg"
        className="w-full"
        isLoading={isPending}
        disabled={!plannedCount}
        onClick={confirm}
      >
        Konfirmasi &amp; Buat Akun
      </Button>
    </AuthCard>
  );
}
