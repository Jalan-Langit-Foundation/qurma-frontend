// Tipe & data cadangan
export type {
  MonthString,
  ProgramInfo,
  ProgramSchedule,
  EnrollmentStatus,
} from "./lib/types";
export { FALLBACK_SCHEDULE } from "./lib/fallback";

// Tanggal & status yang ditetapkan CS QURMA
export {
  getPaymentDeadline,
  isPastPaymentDeadline,
  type PaymentDeadline,
} from "./lib/payment-deadline";
export type { EnrollmentWindow } from "./lib/enrollment-window";

// Komponen client
export {
  ProgramProvider,
  useProgramSchedule,
  useEnrollmentWindow,
} from "./components/program-provider";
