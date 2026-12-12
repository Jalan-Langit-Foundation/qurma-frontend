import * as React from "react";

/** Label melayang di samping ikon saat sidebar diciutkan. */
export function SidebarTooltip({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-[calc(100%+12px)] z-50 hidden -translate-y-1/2 rounded-lg bg-night px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-white group-hover/nav:block group-focus-visible/nav:block"
    >
      {children}
    </span>
  );
}
