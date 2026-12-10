"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/server";
import { ROUTES } from "@/config/navigation";
import { isPackageId } from "@/features/packages";
import { ApiError, toUserMessage } from "@/lib/api/api-error";
import { getProgram, getEnrollmentWindow } from "@/features/program/server";
import { formatTanggal } from "@/lib/format";
import { createSaving } from "./api/savings.api";
import {
  mudhohiFieldsSchema,
  refineMudhohiName,
  resolveMudhohiName,
} from "./lib/mudhohi";
import { getStartMonthOptions } from "./lib/start-months";
import { currentYearMonth } from "./lib/year-month";

export interface CreateSavingActionError {
  ok: false;
  message: string;
  hasActiveSaving?: boolean;
}

const mudhohiInputSchema = mudhohiFieldsSchema.superRefine(refineMudhohiName);

export async function createSavingAction(input: {
  packageId: string;
  startMonth: string;
  qurbanFor: string;
  mudhohiName: string;
}): Promise<CreateSavingActionError> {
  const enrollment = await getEnrollmentWindow();
  if (enrollment.state === "not_opened") {
    return {
      ok: false,
      message:
        "Pendaftaran tabungan online belum dibuka. Silakan hubungi CS QURMA melalui WhatsApp.",
    };
  }
  if (enrollment.state === "closed") {
    return {
      ok: false,
      message: `Pendaftaran Tabungan Qurban sudah ditutup (batas pendaftaran: ${formatTanggal(enrollment.deadline)}).`,
    };
  }

  if (!isPackageId(input.packageId)) {
    return { ok: false, message: "Paket qurban tidak ditemukan." };
  }

  const mudhohi = mudhohiInputSchema.safeParse({
    qurban_for: input.qurbanFor,
    mudhohi_name: input.mudhohiName,
  });
  if (!mudhohi.success) {
    return {
      ok: false,
      message:
        mudhohi.error.issues[0]?.message ??
        "Data atas nama qurban belum sesuai.",
    };
  }

  const { schedule } = await getProgram();
  const option = getStartMonthOptions(currentYearMonth(), schedule).find(
    (candidate) => candidate.value === input.startMonth,
  );
  if (!option) {
    return {
      ok: false,
      message: "Bulan mulai menabung tidak tersedia. Silakan pilih bulan lain.",
    };
  }

  // Atas nama sendiri → nama mudhohi = nama akun saat ini
  const user =
    mudhohi.data.qurban_for === "self" ? await getCurrentUser() : null;
  const mudhohiName = resolveMudhohiName(
    mudhohi.data.qurban_for,
    user?.name ?? "",
    mudhohi.data.mudhohi_name,
  );
  if (!mudhohiName) {
    return {
      ok: false,
      message: "Nama akun belum tersedia. Silakan muat ulang halaman.",
    };
  }

  try {
    const result = await createSaving({
      packageId: input.packageId,
      startMonth: option.value,
      tenorMonths: option.tenorMonths,
      qurbanFor: mudhohi.data.qurban_for,
      mudhohiName,
    });
    if (result.status === "conflict") {
      return { ok: false, message: result.message, hasActiveSaving: true };
    }
  } catch (error) {
    const fieldMessage =
      error instanceof ApiError
        ? Object.values(error.fieldErrors)[0]
        : undefined;
    return { ok: false, message: fieldMessage ?? toUserMessage(error) };
  }

  redirect(ROUTES.dashboard);
}
