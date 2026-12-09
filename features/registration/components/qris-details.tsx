"use client";

import * as React from "react";
import Image from "next/image";
import { Download, X, ZoomIn } from "lucide-react";
import { buttonClassName } from "@/components/ui/button-styles";
import { PAYMENT_CHANNELS } from "@/config/payment";
import { useModalDialog } from "@/hooks/use-modal-dialog";

const QRIS = PAYMENT_CHANNELS.qris;
const ALT = `QRIS resmi ${QRIS.merchantName}, NMID ${QRIS.nmid}`;

/** Langkah bayar QRIS, sama di kartu & tampilan layar penuh. */
const QRIS_STEPS = [
  {
    title: "Buka aplikasi pembayaran",
    body: "M-banking atau e-wallet apa pun yang mendukung QRIS.",
  },
  {
    title: "Pindai kode QR",
    body: "Arahkan kamera ke kode. Dari HP yang sama? Simpan QRIS lalu pilih unggah dari galeri.",
  },
  {
    title: "Cek nama penerima",
    body: `Pastikan tertulis ${QRIS.merchantName}.`,
  },
  {
    title: "Isi nominal & bayar",
    body: "Gunakan nominal yang sama dengan yang Anda isi di form setoran awal.",
  },
  {
    title: "Simpan bukti pembayaran",
    body: "Tangkapan layar transaksi berhasil, lalu unggah di form.",
  },
] as const;

function SaveQrisLink({ className }: { className?: string }) {
  return (
    <a
      href={QRIS.imageSrc}
      download={QRIS.downloadName}
      className={buttonClassName({ variant: "outline", size: "md", className })}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      Simpan QRIS
    </a>
  );
}

function QrisSteps() {
  return (
    <ol className="space-y-4">
      {QRIS_STEPS.map((step, index) => (
        <li key={step.title} className="flex gap-3">
          <span
            aria-hidden="true"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft font-heading text-xs font-bold text-brand-strong"
          >
            {index + 1}
          </span>
          <span className="min-w-0 font-body text-sm leading-relaxed">
            <span className="block font-heading font-semibold text-ink">
              {step.title}
            </span>
            <span className="block text-body">{step.body}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Versi singkat di kartu; versi lengkap di layar penuh. */
const QRIS_QUICK_STEPS = [
  "Pindai QRIS dengan m-banking/e-wallet. Dari HP yang sama? Simpan QRIS, lalu unggah dari galeri.",
  `Pastikan penerima tertulis ${QRIS.merchantName}.`,
  "Bayar, lalu simpan bukti untuk diunggah di bawah.",
] as const;

/** Kunci gulir halaman di belakang selama tampilan layar penuh terbuka. */
function useLockPageScroll(locked: boolean) {
  React.useEffect(() => {
    if (!locked) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [locked]);
}

/**
 * QRIS resmi: dipindai langsung, diperbesar layar penuh (memudahkan kamera
 * HP membaca dari layar laptop), atau disimpan untuk diunggah dari galeri.
 */
export function QrisDetails() {
  const [zoomed, setZoomed] = React.useState(false);
  const dialogRef = useModalDialog(zoomed);
  useLockPageScroll(zoomed);
  const titleId = React.useId();
  const descriptionId = React.useId();
  const close = () => setZoomed(false);

  return (
    <div className="space-y-4 rounded-2xl border border-line bg-canvas p-4 sm:p-5">
      <div className="flex flex-col items-center gap-2">
        {/* Satu-satunya pemicu layar penuh: gambar itu sendiri */}
        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-haspopup="dialog"
          aria-label={`Perbesar QRIS ${QRIS.merchantName}`}
          className="group flex cursor-zoom-in flex-col items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-line transition hover:shadow-md hover:ring-brand focus-ring"
        >
          {/* unoptimized: pola QR dikirim apa adanya agar tetap terbaca */}
          <Image
            src={QRIS.imageSrc}
            alt={ALT}
            width={280}
            height={280}
            unoptimized
            className="h-auto w-[220px] sm:w-[260px]"
          />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 font-heading text-xs font-semibold text-brand-strong transition-colors group-hover:bg-brand group-hover:text-white">
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            Ketuk untuk memperbesar
          </span>
        </button>
        <p className="text-center font-body text-xs text-muted">
          Penerima{" "}
          <span className="font-semibold text-ink">{QRIS.merchantName}</span>
          <span aria-hidden="true"> · </span>
          <span className="sr-only">, </span>
          NMID <span className="tabular-nums">{QRIS.nmid}</span>
        </p>
      </div>

      <ol className="space-y-2 rounded-xl bg-white p-4">
        {QRIS_QUICK_STEPS.map((step, index) => (
          <li
            key={step}
            className="flex gap-2.5 font-body text-xs leading-relaxed text-body sm:text-sm"
          >
            <span
              aria-hidden="true"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-soft font-heading text-[11px] font-bold text-brand-strong"
            >
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>

      <div className="flex justify-center">
        <SaveQrisLink className="w-full sm:w-auto" />
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClose={close}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-white p-0 backdrop:bg-white"
      >
        <div className="flex h-full flex-col">
          <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-4 py-3 sm:px-6 sm:py-4">
            <div className="min-w-0">
              <h2
                id={titleId}
                className="font-heading text-base font-semibold text-ink sm:text-lg"
              >
                Bayar dengan {QRIS.label}
              </h2>
              <p
                id={descriptionId}
                className="font-body text-xs text-body sm:text-sm"
              >
                Penerima {QRIS.merchantName} · NMID {QRIS.nmid}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              autoFocus
              className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-surface px-4 font-heading text-sm font-semibold text-ink transition-colors hover:bg-brand-soft hover:text-brand-strong focus-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Tutup
              <kbd className="ml-1 hidden rounded border border-line bg-white px-1.5 py-0.5 font-body text-[10px] text-muted sm:inline">
                Esc
              </kbd>
            </button>
          </header>

          {/* min-h-0: area gambar mengikuti sisa tinggi layar, tidak memanjang */}
          <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-1">
            <div className="flex min-h-0 items-center justify-center p-4 sm:p-6">
              <Image
                src={QRIS.imageSrc}
                alt={ALT}
                width={800}
                height={800}
                unoptimized
                className="h-auto max-h-full w-auto max-w-full object-contain"
              />
            </div>

            <aside className="flex flex-col gap-4 border-t border-line bg-canvas px-4 py-4 sm:px-6 lg:border-t-0 lg:border-l lg:py-6">
              <p className="hidden font-heading text-xs font-semibold tracking-wider text-brand-strong uppercase lg:block">
                Cara bayar dengan QRIS
              </p>
              <div className="hidden lg:block">
                <QrisSteps />
              </div>
              <p className="font-body text-xs leading-relaxed text-body lg:hidden">
                Pindai dengan aplikasi m-banking atau e-wallet, pastikan
                penerima {QRIS.merchantName}, lalu simpan bukti pembayaran.
              </p>
              <div className="mt-auto flex flex-col gap-2 sm:flex-row lg:flex-col">
                <SaveQrisLink className="w-full" />
                <button
                  type="button"
                  onClick={close}
                  className={buttonClassName({
                    variant: "primary",
                    size: "md",
                    className: "w-full",
                  })}
                >
                  Sudah Bayar, Lanjut Unggah Bukti
                </button>
              </div>
            </aside>
          </div>
        </div>
      </dialog>
    </div>
  );
}
