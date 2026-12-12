import * as React from "react";
import { cn } from "@/lib/utils";

export interface DetailRowProps {
  label: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  labelClassName?: string;
  valueClassName?: string;
}

export function DetailRow({
  label,
  children,
  className,
  labelClassName,
  valueClassName,
}: DetailRowProps) {
  return (
    <div className={cn("flex justify-between gap-4", className)}>
      <dt className={cn("shrink-0 text-muted", labelClassName)}>{label}</dt>
      <dd
        className={cn(
          "min-w-0 text-right font-heading font-semibold wrap-anywhere text-ink",
          valueClassName,
        )}
      >
        {children}
      </dd>
    </div>
  );
}

export interface DetailItem {
  label: string;
  value: React.ReactNode;
  /** Gaya nilai khusus untuk satu baris, mis. teks "menunggu" */
  valueClassName?: string;
}

export interface DetailListProps {
  items: readonly DetailItem[];
  /** Gaya `<dl>`: pembatas, padding, ukuran huruf */
  className?: string;
  rowClassName?: string;
  labelClassName?: string;
  valueClassName?: string;
}

/** Daftar baris label–nilai dari array (Rekap Order, aktivasi, lacak). */
export function DetailList({
  items,
  className,
  rowClassName,
  labelClassName,
  valueClassName,
}: DetailListProps) {
  return (
    <dl className={className}>
      {items.map((item) => (
        <DetailRow
          key={item.label}
          label={item.label}
          className={rowClassName}
          labelClassName={labelClassName}
          valueClassName={cn(valueClassName, item.valueClassName)}
        >
          {item.value}
        </DetailRow>
      ))}
    </dl>
  );
}
