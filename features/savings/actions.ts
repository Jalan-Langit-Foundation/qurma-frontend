"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/server";
import { ROUTES } from "@/config/navigation";
import { isPackageId } from "@/features/packages";
import { ApiError, toUserMessage } from "@/lib/api/api-error";
import { ensureEnrollmentOpen, getProgram } from "@/features/program/server";
import { createSaving, updateMudhohi } from "./api/savings.api";
import { mudhohiInputSchema, resolveMudhohiName } from "./lib/mudhohi";
import { getStartMonthOptions } from "./lib/start-months";
import { currentYearMonth } from "./lib/year-month";

export interface CreateSavingActionError {
  ok: false;
  message: string;
  hasActiveSaving?: boolean;
}

export async function createSavingAction(input: {
  packageId: string;
  startMonth: string;
  qurbanFor: string;
  mudhohiName: string;
}): Promise<CreateSavingActionError> {
  const enrollment = await ensureEnrollmentOpen();
  if (!enrollment.ok) return enrollment;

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

  const user = await getCurrentUser();
  const mudhohiName = resolveMudhohiName(
    mudhohi.data.qurban_for,
    user.name,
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

  const accountActive =
    user.accountStatus === null || user.accountStatus === "active";
  redirect(accountActive ? ROUTES.dashboard : ROUTES.initialDeposit);
}

export type UpdateMudhohiActionResult =
  { ok: true } | { ok: false; message: string };

export async function updateMudhohiAction(input: {
  savingId: number;
  qurbanFor: string;
  mudhohiName: string;
}): Promise<UpdateMudhohiActionResult> {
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

  try {
    await updateMudhohi(input.savingId, {
      qurbanFor: mudhohi.data.qurban_for,
      mudhohiName: resolveMudhohiName(
        mudhohi.data.qurban_for,
        "",
        mudhohi.data.mudhohi_name,
      ),
    });
  } catch (error) {
    const fieldMessage =
      error instanceof ApiError
        ? Object.values(error.fieldErrors)[0]
        : undefined;
    return { ok: false, message: fieldMessage ?? toUserMessage(error) };
  }

  revalidatePath(ROUTES.dashboard);
  revalidatePath(ROUTES.savingPackages);
  return { ok: true };
}
