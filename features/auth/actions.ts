"use server";

import { redirect } from "next/navigation";
import { ROUTES } from "@/config/navigation";
import { ApiError, toUserMessage } from "@/lib/api/api-error";
import { serverEnv } from "@/lib/server/env";
import {
  clearSessionToken,
  getSessionToken,
  setSessionToken,
} from "@/lib/server/session";
import { zodFieldErrors } from "@/lib/validation";
import { isPackageId } from "@/features/packages";
import { getProgram, getSavingRegistration } from "@/features/program/server";
import {
  createSaving,
  currentYearMonth,
  getStartMonthOptions,
  resolveMudhohiName,
} from "@/features/savings/server";
import { formatTanggal } from "@/lib/format";
import { loginRequest, logoutRequest, registerRequest } from "./api/auth.api";
import { getSafeRedirectPath } from "./lib/redirect";
import {
  loginSchema,
  registerOrderSchema,
  type LoginFormData,
  type RegisterOrder,
} from "./lib/schemas";
import type { AuthActionError } from "./lib/types";

const INVALID_INPUT_MESSAGE =
  "Data yang diisi belum sesuai. Silakan periksa kembali.";

function toActionError(error: unknown): AuthActionError {
  if (error instanceof ApiError) {
    return {
      ok: false,
      message: toUserMessage(error),
      fieldErrors: error.fieldErrors,
    };
  }
  console.error("[auth] kesalahan tak terduga:", error);
  return { ok: false, message: toUserMessage(error) };
}

/**
 * Login penabung.
 * Sukses → token disimpan di cookie HttpOnly → redirect ke ?next= atau dashboard.
 */
export async function loginAction(
  input: LoginFormData,
  next: string | null,
): Promise<AuthActionError> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: INVALID_INPUT_MESSAGE,
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  try {
    const session = await loginRequest({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    // Admin mengelola data lewat panel Filament, bukan lewat website ini
    if (session.user.role === "admin") {
      await logoutRequest(session.token);
      const panelHint = serverEnv.adminPanelUrl
        ? ` di ${serverEnv.adminPanelUrl}`
        : "";
      return {
        ok: false,
        message: `Akun admin tidak dapat masuk di halaman ini. Silakan masuk melalui panel admin${panelHint}.`,
      };
    }

    await setSessionToken(session.token, { remember: parsed.data.remember });
  } catch (error) {
    return toActionError(error);
  }

  // redirect() harus di luar try/catch
  redirect(getSafeRedirectPath(next));
}

/**
 * Konfirmasi akhir alur daftar 3 langkah ("Konfirmasi & Buat Akun"):
 * buat akun (token langsung diberikan backend), simpan sesi, lalu buat
 * tabungan sesuai paket & rencana setoran di Rekap Order.
 */
export async function registerOrderAction(
  order: RegisterOrder,
): Promise<AuthActionError> {
  const parsed = registerOrderSchema.safeParse(order);
  if (!parsed.success) {
    return { ok: false, message: INVALID_INPUT_MESSAGE };
  }
  const { account, consent, packageId, depositCount } = parsed.data;

  if (!isPackageId(packageId)) {
    return { ok: false, message: "Paket qurban tidak ditemukan." };
  }

  const registration = await getSavingRegistration();
  if (registration.state !== "open") {
    return {
      ok: false,
      message:
        registration.state === "closed"
          ? `Pendaftaran Tabungan Qurban sudah ditutup (batas pendaftaran: ${formatTanggal(registration.deadline)}).`
          : "Pendaftaran tabungan online belum dibuka. Silakan hubungi CS QURMA melalui WhatsApp.",
    };
  }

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
      terms_version: consent.termsVersion,
      terms_accepted_at: consent.acceptedAt,
      sedekah_transfer_consent: consent.sedekahTransfer,
    });
    token = session.token;
    // Akun baru → sesi bertahan 30 hari agar tidak langsung keluar
    await setSessionToken(token, { remember: true });
  } catch (error) {
    return toActionError(error);
  }

  // Akun sudah dibuat. Bila tabungan gagal dibuat, lanjutkan di /tabungan/baru
  let savingCreated = false;
  try {
    const result = await createSaving(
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
    savingCreated = result.status === "created";
  } catch (error) {
    console.error("[auth] tabungan gagal dibuat setelah daftar:", error);
  }

  redirect(
    savingCreated
      ? ROUTES.dashboard
      : `${ROUTES.newSaving}?paket=${encodeURIComponent(packageId)}`,
  );
}

/** Keluar: cabut token di backend, hapus cookie, kembali ke halaman login. */
export async function logoutAction(): Promise<void> {
  const token = await getSessionToken();
  if (token) await logoutRequest(token);
  await clearSessionToken();
  redirect(ROUTES.login);
}
