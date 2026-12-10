import type { Saving } from "@/features/savings";
import { ratio } from "./ratio";

export interface GaugeSegment {
  key: "collected" | "next" | "remaining";
  label: string;
  amount: number;
  ratio: number;
}

export interface GaugeView {
  percent: number;
  collected: number;
  segments: GaugeSegment[];
  /** Pengajuan menunggu verifikasi: TIDAK termasuk `collected` */
  pendingAmount: number;
}

/** Kartu progres: hanya saldo terverifikasi yang mengisi gauge. */
export function buildGaugeView(saving: Saving, pendingAmount = 0): GaugeView {
  const target = saving.targetAmount;
  const collected = Math.min(saving.totalPaid, target);
  const next = Math.min(
    saving.nextInstallment?.amount ?? 0,
    target - collected,
  );
  const remaining = Math.max(0, target - collected - next);

  const segments: GaugeSegment[] = [
    {
      key: "collected",
      label: "Terverifikasi",
      amount: collected,
      ratio: ratio(collected, target),
    },
    {
      key: "next",
      label: "Bulan depan",
      amount: next,
      ratio: ratio(next, target),
    },
    {
      key: "remaining",
      label: "Sisa",
      amount: remaining,
      ratio: ratio(remaining, target),
    },
  ];

  return {
    percent: saving.progressPercent,
    collected: saving.totalPaid,
    segments,
    pendingAmount,
  };
}

/** Busur SVG per segmen (dalam persen panjang busur), dengan celah antarsegmen. */
export function toGaugeArcs(
  segments: readonly GaugeSegment[],
  gap: number,
): { key: GaugeSegment["key"]; start: number; length: number }[] {
  const visible = segments.filter((segment) => segment.ratio > 0);
  return visible.map((segment, index) => {
    const start = visible
      .slice(0, index)
      .reduce((sum, previous) => sum + previous.ratio * 100, 0);
    const isLast = index === visible.length - 1;
    return {
      key: segment.key,
      start,
      length: Math.max(0, segment.ratio * 100 - (isLast ? 0 : gap)),
    };
  });
}
