"use client";

import * as React from "react";
import { SAVINGS_PROGRAM } from "@/features/savings";
import type { RegisterConsent, RegisterFormData } from "../../lib/schemas";

interface RegisterFlowState {
  account: RegisterFormData | null;
  consent: RegisterConsent | null;
  packageId: string | null;
  depositCount: number;
  accountErrors: Record<string, string> | null;
}

interface RegisterFlowValue extends RegisterFlowState {
  saveAccount: (account: RegisterFormData) => void;
  saveConsent: (consent: RegisterConsent) => void;
  selectPackage: (packageId: string) => void;
  selectDepositCount: (count: number) => void;
  returnWithAccountErrors: (errors: Record<string, string>) => void;
}

const INITIAL_STATE: RegisterFlowState = {
  account: null,
  consent: null,
  packageId: null,
  depositCount: SAVINGS_PROGRAM.defaultDepositCount,
  accountErrors: null,
};

const RegisterFlowContext = React.createContext<RegisterFlowValue | null>(null);

/**
 * Data pendaftaran disimpan sementara di memori selama berpindah langkah
 * (layout /register tetap ter-mount). Sengaja tidak memakai localStorage
 * atau sessionStorage karena berisi kata sandi; muat ulang = mulai lagi.
 */
export function RegisterFlowProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = React.useState(INITIAL_STATE);

  const value = React.useMemo<RegisterFlowValue>(
    () => ({
      ...state,
      saveAccount: (account) =>
        setState((prev) => ({ ...prev, account, accountErrors: null })),
      saveConsent: (consent) => setState((prev) => ({ ...prev, consent })),
      selectPackage: (packageId) =>
        setState((prev) => ({ ...prev, packageId })),
      selectDepositCount: (depositCount) =>
        setState((prev) => ({ ...prev, depositCount })),
      returnWithAccountErrors: (accountErrors) =>
        setState((prev) => ({ ...prev, accountErrors })),
    }),
    [state],
  );

  return (
    <RegisterFlowContext.Provider value={value}>
      {children}
    </RegisterFlowContext.Provider>
  );
}

export function useRegisterFlow(): RegisterFlowValue {
  const value = React.useContext(RegisterFlowContext);
  if (!value) {
    throw new Error(
      "useRegisterFlow harus dipakai di dalam RegisterFlowProvider",
    );
  }
  return value;
}
