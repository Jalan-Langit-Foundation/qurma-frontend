import "server-only";
import { env } from "@/config/env";
import {
  enrollmentClosedMessage,
  resolveEnrollmentWindow,
  type EnrollmentWindow,
} from "../lib/enrollment-window";
import { getProgram } from "./program.api";

export async function getEnrollmentWindow(): Promise<EnrollmentWindow> {
  if (!env.enrollmentOpen) return { state: "not_opened" };
  const { enrollment } = await getProgram();
  return resolveEnrollmentWindow(true, enrollment);
}

export async function ensureEnrollmentOpen(): Promise<
  { ok: true } | { ok: false; message: string }
> {
  const message = enrollmentClosedMessage(await getEnrollmentWindow());
  return message === null ? { ok: true } : { ok: false, message };
}
