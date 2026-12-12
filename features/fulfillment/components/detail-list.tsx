import * as React from "react";
import { DetailList as BaseDetailList } from "@/components/ui/detail-list";

const PENDING_TEXT = "Menunggu informasi dari CS QURMA";

export interface DetailItem {
  label: string;

  value: React.ReactNode | null;
}

export function DetailList({ items }: { items: DetailItem[] }) {
  return (
    <BaseDetailList
      items={items.map((item) =>
        item.value === null
          ? {
              label: item.label,
              value: PENDING_TEXT,
              valueClassName:
                "basis-full font-body text-xs font-normal text-muted italic",
            }
          : { label: item.label, value: item.value },
      )}
      className="divide-y divide-slate-100 font-body text-sm"
      rowClassName="flex-wrap items-center gap-2 py-3 first:pt-0 last:pb-0"
      labelClassName="shrink"
      valueClassName="text-left"
    />
  );
}
