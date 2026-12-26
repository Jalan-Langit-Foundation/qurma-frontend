import Link from "next/link";
import { ArrowRight, MessageCircle, RotateCcw, Upload } from "lucide-react";
import { WhatsappLink } from "@/components/layout";
import { BentoCard } from "@/components/ui/bento-card";
import { CS_CONTACT } from "@/config/contact";
import { ROUTES } from "@/config/navigation";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp/messages";
import { SubmissionStatusBadge } from "@/features/payments";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DashboardView } from "../lib/dashboard-view";
import { DEPOSIT_HISTORY, PAYMENT_HISTORY } from "../lib/history-copy";

const ACTION_LINK =
  "inline-flex items-center gap-1 rounded font-semibold underline underline-offset-2 focus-ring";

export function PaymentHistoryCard({
  data,
  highlightCode,
  canDeposit = false,
  className,
}: {
  data: DashboardView["payments"];

  highlightCode?: string | null;
  canDeposit?: boolean;
  className?: string;
}) {
  return (
    <BentoCard
      id={PAYMENT_HISTORY.anchor}
      title={PAYMENT_HISTORY.title}
      description={PAYMENT_HISTORY.description}
      className={cn("scroll-mt-6", className)}
      action={
        <Link
          href={DEPOSIT_HISTORY.href}
          className="inline-flex shrink-0 items-center gap-1 rounded-full text-xs font-semibold text-brand-strong hover:underline focus-ring"
        >
          {DEPOSIT_HISTORY.title}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {data.items.length === 0 ? (
        <p className="text-sm text-body">
          Belum ada pengajuan pembayaran. Setelah Anda menambah setoran, status
          verifikasinya tampil di sini.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {data.items.map((item) => (
            <li
              key={item.code}
              className={cn(
                "flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4",
                item.code === highlightCode &&
                  "-mx-3 rounded-2xl bg-brand-mist px-3 first:pt-3",
              )}
            >
              <div className="min-w-0 space-y-0.5">
                <p className="font-heading text-sm font-semibold text-ink tabular-nums">
                  {formatRupiah(item.amount)}
                  <span className="ml-2 font-body text-xs font-normal text-muted">
                    {item.kindLabel} · {item.methodLabel}
                  </span>
                </p>
                <p className="text-xs text-muted">
                  {item.dateLabel} ·{" "}
                  <span className="font-medium text-body tabular-nums">
                    {item.code}
                  </span>
                </p>
                {item.status === "needs_clarification" && (
                  <div className="mt-2 space-y-2 rounded-xl bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                    <p>
                      <span className="font-semibold">Catatan Finance: </span>
                      {item.note ??
                        "Ada data atau bukti yang perlu diperiksa kembali."}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {canDeposit && item.fix === "update" && (
                        <Link href={ROUTES.addDeposit} className={ACTION_LINK}>
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          Perbarui Setoran
                        </Link>
                      )}
                      <WhatsappLink
                        message={WHATSAPP_MESSAGES.paymentClarification(
                          item.code,
                        )}
                        className={ACTION_LINK}
                      >
                        <MessageCircle
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Hubungi {CS_CONTACT.salutation}
                      </WhatsappLink>
                    </div>
                  </div>
                )}
                {item.status === "rejected" && (
                  <div className="mt-2 space-y-2 rounded-xl bg-rose-50 px-3 py-2 text-xs leading-relaxed text-rose-900">
                    <p>
                      <span className="font-semibold">Alasan: </span>
                      {item.note ?? "Pembayaran tidak dapat dicatat."}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {canDeposit && item.fix === "resend" && (
                        <Link href={ROUTES.addDeposit} className={ACTION_LINK}>
                          <RotateCcw
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Kirim Ulang Setoran
                        </Link>
                      )}
                      <WhatsappLink
                        message={WHATSAPP_MESSAGES.paymentRejected(item.code)}
                        className={ACTION_LINK}
                      >
                        <MessageCircle
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Hubungi {CS_CONTACT.salutation}
                      </WhatsappLink>
                    </div>
                  </div>
                )}
              </div>
              <SubmissionStatusBadge
                status={item.status}
                className="self-start"
              />
            </li>
          ))}
        </ul>
      )}
    </BentoCard>
  );
}
