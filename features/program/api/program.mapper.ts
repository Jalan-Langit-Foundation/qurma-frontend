import { mergeApiPackages } from "@/features/packages";
import { FALLBACK_SCHEDULE } from "../lib/fallback";
import type {
  ProgramInfo,
  ProgramSchedule,
  RegistrationStatus,
} from "../lib/types";
import type { ProgramDto } from "./program.dto";

function toProgramSchedule(program: ProgramDto["program"]): ProgramSchedule {
  const fb = FALLBACK_SCHEDULE;
  return {
    openingMonth: program.opening_month ?? fb.openingMonth,
    lastInstallmentMonth:
      program.last_installment_month ?? fb.lastInstallmentMonth,
    maxTenor: program.max_tenor ?? fb.maxTenor,
    defaultTenor: program.default_tenor ?? fb.defaultTenor,
    rounding: program.rounding ?? fb.rounding,
    payoffDeadline: program.payoff_deadline ?? fb.payoffDeadline,
    eidAlAdhaDate: program.idul_adha_date ?? fb.eidAlAdhaDate,
    eidAlAdhaIsEstimate:
      program.idul_adha_is_estimate ?? fb.eidAlAdhaIsEstimate,
  };
}

function toRegistrationStatus(
  program: ProgramDto["program"],
): RegistrationStatus | null {
  const { registration_open: open, registration_deadline: deadline } = program;
  if (open === undefined || deadline === undefined) return null;
  return { open, deadline };
}

export function toProgramInfo(dto: ProgramDto): ProgramInfo {
  return {
    packages: mergeApiPackages(dto.program.packages),
    schedule: toProgramSchedule(dto.program),
    registration: toRegistrationStatus(dto.program),
    source: "api",
  };
}
