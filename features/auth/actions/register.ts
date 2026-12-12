"use server";

import { redirect } from "next/navigation";
import { ROUTES } from "@/config/navigation";
import { setSessionToken } from "@/lib/server/session";
import { isPackageId } from "@/features/packages";
import { ensureEnrollmentOpen, getProgram } from "@/features/program/server";
import {
  createSaving,
  currentYearMonth,
  getStartMonthOptions,
  resolveMudhohiName,
} from "@/features/savings/server";
import { registerRequest } from "../api/auth.api";
import { INVALID_ORDER_ERROR, toActionError } from "../lib/action-error";
import { registerOrderSchema, type RegisterOrder } from "../lib/schemas";
import type { AuthActionError } from "../lib/types";

export async function registerOrderAction(
  order: RegisterOrder,
): Promise<AuthActionError> {
  const parsed = registerOrderSchema.safeParse(order);
  if (!parsed.success) {
    return INVALID_ORDER_ERROR;
  }
  const { account, consent, packageId, depositCount } = parsed.data;

  if (!isPackageId(packageId)) {
    return { ok: false, message: "Paket qurban tidak ditemukan." };
  }

  const enrollment = await ensureEnrollmentOpen();
  if (!enrollment.ok) return enrollment;

  const { schedule } = await getProgram();
  const [start] = getStartMonthOptions(currentYearMonth(), schedule);
  if (!start) {
    return {
      ok: false,
      message:
        "Batas pelunasan program sudah terlewati. Hubungi CS QURMA untuk informasi program berikutnya.",
    };
  }

  let token: string;
  try {
    const session = await registerRequest({
      name: account.name,
      email: account.email,
      phone: account.phone,
      password: account.password,
      password_confirmation: account.password_confirmation,
      terms_accepted: consent.terms,
      terms_version: consent.termsVersion,
      terms_accepted_at: consent.acceptedAt,
      sedekah_transfer_consent: consent.sedekahTransfer,
    });
    token = session.token;

    await setSessionToken(token, { remember: true });
  } catch (error) {
    return toActionError(error);
  }

  try {
    await createSaving(
      {
        packageId,
        startMonth: start.value,
        tenorMonths: Math.min(depositCount, start.tenorMonths),
        qurbanFor: account.qurban_for,
        mudhohiName: resolveMudhohiName(
          account.qurban_for,
          account.name,
          account.mudhohi_name,
        ),
      },
      token,
    );
  } catch (error) {
    console.error("[auth] tabungan gagal dibuat setelah daftar:", error);
  }

  redirect(ROUTES.initialDeposit);
}
