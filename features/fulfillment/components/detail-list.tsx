import * as React from "react";

const PENDING_TEXT = "Menunggu informasi dari CS QURMA";

export interface DetailItem {
  label: string;
  value: React.ReactNode | null;
}

export function DetailList({ items }: { items: DetailItem[] }) {
  return (
    <dl className="divide-y divide-slate-100 font-body text-sm">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
        >
          <dt className="text-muted">{item.label}</dt>
          <dd
            className={
              item.value === null
                ? "min-w-0 text-xs text-muted italic"
                : "min-w-0 font-heading font-semibold wrap-anywhere text-ink"
            }
          >
            {item.value ?? PENDING_TEXT}
          </dd>
        </div>
      ))}
    </dl>
  );
}
