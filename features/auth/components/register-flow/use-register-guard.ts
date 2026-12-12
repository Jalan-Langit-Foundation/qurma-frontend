"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { registerStepHref, type RegisterStepId } from "../../lib/register-flow";
import { useRegisterFlow } from "./register-flow-provider";

export function useRegisterGuard(
  step: Exclude<RegisterStepId, "data" | "setoran">,
  next: string | null,
): boolean {
  const router = useRouter();
  const { account, consent } = useRegisterFlow();
  const missing: RegisterStepId | null = !account
    ? "data"
    : step === "rekap" && !consent
      ? "persetujuan"
      : null;

  React.useEffect(() => {
    if (missing) router.replace(registerStepHref(missing, next));
  }, [missing, next, router]);

  return missing === null;
}
