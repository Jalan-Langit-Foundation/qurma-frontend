import "server-only";
import * as React from "react";
import { MemberPage, PageHeader, PagePlaceholder } from "@/components/layout";
import { ROUTES } from "@/config/navigation";
import { getCurrentUser } from "@/features/auth/server";
import { getCurrentSaving } from "../api/savings.api";
import {
  CONTINUE_PARAM,
  continueNewSavingHref,
  resolveNewSavingGate,
} from "../lib/new-saving-gate";
import { NewSavingForm } from "./new-saving-form";

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? null;

/**
 * Halaman /tabungan/baru. Tabungan berjalan → tidak bisa membuat baru;
 * tabungan sudah lunas → konfirmasi dulu sebelum form tampil.
 */
export async function NewSavingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [current, user, params] = await Promise.all([
    getCurrentSaving(),
    getCurrentUser(),
    searchParams,
  ]);
  const gate = resolveNewSavingGate(
    current?.status ?? null,
    first(params[CONTINUE_PARAM]) === "1",
  );

  if (current && gate === "completed") {
    return (
      <PagePlaceholder
        eyebrow="Tabungan Qurban"
        title="Buat Tabungan Baru"
        heading="Tabungan Qurban Anda Sudah Lunas"
        description={`Alhamdulillah, tabungan ${current.packageName} atas nama ${current.mudhohiName ?? user.name} sudah lunas dan sedang dipersiapkan. Ingin berqurban lagi, misalnya atas nama keluarga? Anda bisa membuat tabungan baru.`}
        backLink={{ href: ROUTES.dashboard, label: "Kembali ke Dashboard" }}
        actions={[
          { label: "Lihat Dashboard", href: ROUTES.dashboard },
          {
            label: "Buat Tabungan Baru",
            href: continueNewSavingHref(first(params.paket)),
            variant: "outline",
          },
        ]}
      />
    );
  }

  if (current && gate === "in_progress") {
    return (
      <PagePlaceholder
        eyebrow="Tabungan Qurban"
        title="Buat Tabungan Baru"
        heading="Tabungan Anda Masih Berjalan"
        description={`Anda sudah memiliki tabungan ${current.packageName} yang sedang berjalan. Satu akun hanya dapat memiliki satu tabungan aktif.`}
        backLink={{ href: ROUTES.dashboard, label: "Kembali ke Dashboard" }}
        actions={[{ label: "Lihat Dashboard", href: ROUTES.dashboard }]}
      />
    );
  }

  return (
    <MemberPage>
      <PageHeader
        eyebrow="Tabungan Qurban"
        title="Buat Tabungan Baru"
        description="Pilih paket dan bulan mulai menabung. Tabungan akan berakhir tepat di batas pelunasan program."
        backLink={{ href: ROUTES.dashboard, label: "Kembali ke Dashboard" }}
      />
      <NewSavingForm registrantName={user.name} />
    </MemberPage>
  );
}
