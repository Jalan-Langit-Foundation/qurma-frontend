"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";

const COPIED_RESET_MS = 2000;

/** Kartu ID Peserta dengan tombol salin (untuk berita transfer). */
export function ParticipantIdCard({
  participantId,
}: {
  participantId: string;
}) {
  const headingId = React.useId();
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), COPIED_RESET_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(participantId);
      setCopied(true);
    } catch {
      // Izin clipboard ditolak: ID tetap terlihat dan bisa disalin manual
      setCopied(false);
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-[28px] bg-brand p-5 text-white sm:p-6"
    >
      <h2
        id={headingId}
        className="font-heading text-xs font-semibold tracking-wider text-white/80 uppercase"
      >
        ID Peserta
      </h2>
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="font-heading text-2xl font-bold tracking-wide break-all sm:text-3xl">
          {participantId}
        </p>
        <IconButton
          label={copied ? "ID Peserta tersalin" : "Salin ID Peserta"}
          icon={copied ? <Check /> : <Copy />}
          variant="on-dark"
          size="lg"
          onClick={copy}
        />
      </div>
      <p className="mt-3 text-sm text-white/80">
        Cantumkan ID ini di berita transfer setiap kali menyetor, agar setoran
        langsung tercatat atas nama Anda.
      </p>
      <span aria-live="polite" className="sr-only">
        {copied ? "ID Peserta tersalin" : ""}
      </span>
    </section>
  );
}
