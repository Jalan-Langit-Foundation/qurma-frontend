"use client";

import { Building2, QrCode } from "lucide-react";
import {
  PAYMENT_CHANNELS,
  PAYMENT_METHODS,
  type PaymentMethod,
} from "@/config/payment";
import { cn } from "@/lib/utils";

const ICONS = { bsi: Building2, qris: QrCode } as const;
const HINTS = {
  bsi: "Bank Syariah Indonesia",
  qris: "Scan dari e-wallet / m-banking",
} as const;

interface PaymentMethodPickerProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  disabled?: boolean;
}

/** Dua kartu berdampingan (bukan dropdown): Transfer BSI | QRIS JLF. */
export function PaymentMethodPicker({
  value,
  onChange,
  disabled,
}: PaymentMethodPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Metode pembayaran"
      className="grid grid-cols-2 gap-3"
    >
      {PAYMENT_METHODS.map((method) => {
        const Icon = ICONS[method];
        const active = method === value;
        return (
          <label
            key={method}
            className={cn(
              "relative flex cursor-pointer flex-col items-start gap-2 rounded-2xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand",
              active
                ? "border-brand bg-brand-mist"
                : "border-slate-200 bg-white hover:border-brand",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <input
              type="radio"
              name="method"
              value={method}
              checked={active}
              onChange={() => onChange(method)}
              disabled={disabled}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl",
                active ? "bg-brand text-white" : "bg-surface text-brand-strong",
              )}
            >
              <Icon className="h-5 w-5" />
            </span>
            <span className="font-heading text-sm font-semibold text-ink sm:text-[15px]">
              {PAYMENT_CHANNELS[method].label}
            </span>
            <span className="font-body text-xs leading-snug text-muted">
              {HINTS[method]}
            </span>
          </label>
        );
      })}
    </div>
  );
}
