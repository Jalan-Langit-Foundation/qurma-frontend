import { AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { SUBMISSION_STATUS_INFO } from "../lib/submission-status";
import type { PaymentSubmissionStatus } from "../lib/types";

const STYLES = {
  pending: { className: "bg-brand-soft text-brand-strong", icon: Clock },
  needs_clarification: {
    className: "bg-amber-50 text-amber-800",
    icon: AlertTriangle,
  },
  verified: { className: "bg-emerald-50 text-emerald-700", icon: CheckCircle2 },
  rejected: { className: "bg-slate-100 text-slate-600", icon: XCircle },
} as const;

/** Status pengajuan pembayaran dengan ikon + teks (tidak hanya warna). */
export function SubmissionStatusBadge({
  status,
  className,
}: {
  status: PaymentSubmissionStatus;
  className?: string;
}) {
  const { className: tone, icon: Icon } = STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-heading text-[11px] font-semibold whitespace-nowrap",
        tone,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {SUBMISSION_STATUS_INFO[status].label}
    </span>
  );
}
