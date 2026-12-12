import { ROUTES } from "@/config/navigation";
import { isSavingInProgress } from "./saving-status";
import type { SavingStatus } from "./types";

export const CONTINUE_PARAM = "lanjut";

export type NewSavingGate = "in_progress" | "completed" | "form";

export function resolveNewSavingGate(
  status: SavingStatus | null,
  confirmed: boolean,
): NewSavingGate {
  if (status && isSavingInProgress(status)) return "in_progress";
  if (status === "completed" && !confirmed) return "completed";
  return "form";
}

export function continueNewSavingHref(paket: string | null): string {
  const params = new URLSearchParams();
  if (paket) params.set("paket", paket);
  params.set(CONTINUE_PARAM, "1");
  return `${ROUTES.newSaving}?${params.toString()}`;
}
