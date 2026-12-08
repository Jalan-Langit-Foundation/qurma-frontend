import "server-only";
import * as React from "react";
import { MemberPage, PageHeader, PagePlaceholder } from "@/components/layout";
import { ROUTES } from "@/config/navigation";
import { getCurrentUser } from "@/features/auth/server";
import { getCurrentSaving } from "../api/savings.api";
import { isSavingInProgress } from "../lib/saving-status";
import { NewSavingForm } from "./new-saving-form";

export async function NewSavingPage() {
  const [current, user] = await Promise.all([
    getCurrentSaving(),
    getCurrentUser(),
  ]);

  if (current && isSavingInProgress(current.status)) {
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
