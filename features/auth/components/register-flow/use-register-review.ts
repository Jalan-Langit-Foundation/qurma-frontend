"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePackages } from "@/features/packages";
import { useProgramSchedule } from "@/features/program";
import { useCurrentYearMonth } from "@/features/savings";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import { registerOrderAction } from "../../actions";
import { useAuthParams } from "../../hooks/use-auth-params";
import { packageIdFromParams, registerStepHref } from "../../lib/register-flow";
import {
  buildRegisterReview,
  pickAccountErrors,
} from "../../lib/register-review";
import { useRegisterFlow } from "./register-flow-provider";
import { useRegisterGuard } from "./use-register-guard";

export function useRegisterReview() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { next } = useAuthParams();
  const ready = useRegisterGuard("rekap", next);
  const flow = useRegisterFlow();
  const packages = usePackages();
  const schedule = useProgramSchedule();
  const currentMonth = useCurrentYearMonth();
  const { feedback, clearFeedback, run } = useActionFeedback();
  const [isPending, startTransition] = React.useTransition();

  const view = buildRegisterReview({
    packages,
    schedule,
    currentMonth,
    packageId:
      flow.packageId ?? packageIdFromParams(searchParams.get("paket"), next),
    depositCount: flow.depositCount,
  });

  const { account, consent } = flow;

  const confirm = () => {
    if (!account || !consent || !view.plannedCount) return;
    const order = {
      account,
      consent,
      packageId: view.selected.id,
      depositCount: view.plannedCount,
    };
    startTransition(() =>
      run(() => registerOrderAction(order), {
        toFeedback: (failure) => {
          const accountErrors = pickAccountErrors(failure.fieldErrors);
          if (accountErrors) {
            flow.returnWithAccountErrors(accountErrors);
            router.push(registerStepHref("data", next));
          }
          return { variant: "error", message: failure.message };
        },
      }),
    );
  };

  return {
    ready: ready && account !== null && consent !== null,
    next,
    account,
    consent,
    view,
    feedback,
    clearFeedback,
    isPending,
    confirm,
    selectPackage: flow.selectPackage,
    selectDepositCount: flow.selectDepositCount,
    editDataHref: registerStepHref("data", next),
  };
}
