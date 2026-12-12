"use client";

import * as React from "react";
import { FileCheck2, Upload, X } from "lucide-react";
import { FieldMessage } from "@/components/ui/field";
import { PROOF_UPLOAD } from "@/config/payment";
import { cn } from "@/lib/utils";
import { compressProofImage } from "../lib/compress-image";

interface ProofUploadProps {
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string;
  disabled?: boolean;
}

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Unggah bukti transaksi (foto/screenshot atau PDF). */
export function ProofUpload({
  file,
  onChange,
  error,
  disabled,
}: ProofUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const inputId = React.useId();
  const messageId = `${inputId}-message`;
  const [isPreparing, setIsPreparing] = React.useState(false);
  const busy = disabled || isPreparing;

  const select = async (selected: File | null) => {
    if (!selected) return onChange(null);
    setIsPreparing(true);
    try {
      onChange(await compressProofImage(selected));
    } finally {
      setIsPreparing(false);
    }
  };

  const clear = () => {
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-col gap-1.5 font-body">
      <label
        htmlFor={inputId}
        className="font-heading text-sm font-semibold text-ink"
      >
        Bukti Transaksi
      </label>

      {file ? (
        <div
          className={cn(
            "flex items-center gap-3 rounded-2xl border bg-white px-4 py-3",
            error ? "border-rose-500" : "border-slate-200",
          )}
        >
          <FileCheck2
            className="h-5 w-5 shrink-0 text-brand-strong"
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-ink">
              {file.name}
            </span>
            <span className="text-xs text-muted">{formatSize(file.size)}</span>
          </span>
          <button
            type="button"
            onClick={clear}
            disabled={busy}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink focus-ring disabled:cursor-not-allowed"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Hapus bukti {file.name}</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          aria-describedby={messageId}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed bg-white px-4 py-6 text-center transition-colors hover:border-brand hover:bg-brand-mist focus-ring disabled:cursor-not-allowed disabled:opacity-60",
            error ? "border-rose-500" : "border-slate-200",
          )}
        >
          <Upload className="h-6 w-6 text-brand-strong" aria-hidden="true" />
          <span className="font-heading text-sm font-semibold text-ink">
            {isPreparing ? "Menyiapkan foto…" : "Pilih file bukti transaksi"}
          </span>
          <span className="text-xs text-muted">
            {PROOF_UPLOAD.formatLabel}, maks. {PROOF_UPLOAD.maxLabel}
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        name="proof"
        accept={PROOF_UPLOAD.accept}
        disabled={busy}
        tabIndex={-1}
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        onChange={(event) => void select(event.target.files?.[0] ?? null)}
        className="sr-only"
      />

      <FieldMessage
        id={messageId}
        error={error}
        helperText="Foto, tangkapan layar, atau PDF bukti transfer/pembayaran QRIS."
      />
    </div>
  );
}
