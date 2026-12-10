"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PAYMENT_CHANNELS } from "@/config/payment";

const BSI = PAYMENT_CHANNELS.bsi;

/** Detail rekening BSI + tombol Salin Rekening. */
export function BankTransferDetails() {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(BSI.accountNumber);
      setCopied(true);
    } catch {
      // Clipboard ditolak (mis. bukan HTTPS): nomor tetap bisa dipilih manual
      setCopied(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-line bg-canvas p-4 sm:p-5">
      <dl className="space-y-3 font-body text-sm">
        <div>
          <dt className="text-xs text-muted">Bank</dt>
          <dd className="font-heading font-semibold text-ink">
            {BSI.bankName}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Nomor rekening</dt>
          <dd className="font-heading text-xl font-semibold tracking-wide text-ink tabular-nums select-all">
            {BSI.accountNumber}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Atas nama</dt>
          <dd className="font-heading font-semibold text-ink">
            {BSI.accountName}
          </dd>
        </div>
      </dl>
      <Button
        type="button"
        variant="outline"
        size="md"
        onClick={copy}
        leftIcon={
          copied ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )
        }
        className="w-full sm:w-auto"
      >
        {copied ? "Rekening Tersalin" : "Salin Rekening"}
      </Button>
      <p aria-live="polite" className="sr-only">
        {copied ? "Nomor rekening tersalin." : ""}
      </p>
    </div>
  );
}
