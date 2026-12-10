import "server-only";
import { env } from "@/config/env";
import {
  resolveEnrollmentWindow,
  type EnrollmentWindow,
} from "../lib/enrollment-window";
import { getProgram } from "./program.api";

/** Status pendaftaran gabungan: saklar .env + pengaturan admin (GET /program). */
export async function getEnrollmentWindow(): Promise<EnrollmentWindow> {
  if (!env.enrollmentOpen) return { state: "not_opened" };
  const { enrollment } = await getProgram();
  return resolveEnrollmentWindow(true, enrollment);
}
