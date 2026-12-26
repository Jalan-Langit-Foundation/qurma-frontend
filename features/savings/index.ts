// Aturan program
export { SAVINGS_PROGRAM } from "./lib/program";
export { SAVINGS_POLICY } from "./lib/policy";

// Bulan
export {
  formatMonthShort,
  formatYearMonth,
  formatYearMonthShort,
  type YearMonth,
} from "./lib/year-month";

// Perhitungan
export {
  calculateDepositPlan,
  estimateDepositAmounts,
  resolveDepositCount,
  type DepositCount,
  type DepositPlan,
} from "./lib/deposit-plan";

// Status & perjalanan
export type { InstallmentStatus } from "./lib/installment-status";
export {
  getSavingStatus,
  isSavingInProgress,
  isSavingPaidOff,
  type SavingStatusTone,
} from "./lib/saving-status";
export {
  buildJourneySteps,
  buildJourneyStepsFromStage,
  buildJourneyTimeline,
  type JourneyMilestones,
  type JourneyTimelineStep,
} from "./lib/journey";

// Atas nama qurban (mudhohi)
export {
  EMPTY_MUDHOHI_FIELDS,
  mudhohiFieldsSchema,
  QURBAN_FOR_LABELS,
  refineMudhohiName,
  resolveMudhohiName,
  type MudhohiFields,
  type QurbanFor,
} from "./lib/mudhohi";

// Model domain
export type {
  DepositRecord,
  Installment,
  Saving,
  SavingLedger,
} from "./lib/types";

// Jadwal mulai menabung
export {
  getStartMonthOptions,
  type StartMonthOption,
} from "./lib/start-months";

// Hooks
export { useSavingWindow } from "./hooks/use-saving-window";
export { useCurrentYearMonth } from "./hooks/use-current-year-month";

// Komponen
export { MudhohiFields as MudhohiFieldsInput } from "./components/mudhohi-fields";
export { DepositTable } from "./components/deposit-table";
export { NewSavingForm } from "./components/new-saving-form";
export { MudhohiEditor } from "./components/mudhohi-editor";
export { InstallmentStatusBadge } from "./components/installment-status-badge";
export { DepositRecords } from "./components/deposit-records";
export { JourneyTimeline } from "./components/journey-timeline";
