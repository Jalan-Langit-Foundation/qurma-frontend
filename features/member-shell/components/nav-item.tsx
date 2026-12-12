import * as React from "react";
import Link from "next/link";
import { ExternalLink } from "@/components/ui/external-link";
import { cn } from "@/lib/utils";
import type { MemberNavLink } from "../lib/member-nav";
import { NavIcon } from "./nav-icon";
import { SidebarTooltip } from "./sidebar-tooltip";

const linkBase =
  "group/nav relative flex min-h-11 items-center gap-3 rounded-xl px-3 font-heading text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

export function NavItem({
  link,
  active,
  collapsed,
  onNavigate,
}: {
  link: MemberNavLink;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const locked = link.href === null;
  const className = cn(
    linkBase,
    collapsed && "justify-center px-0",
    active
      ? "bg-night font-semibold text-white"
      : locked
        ? "cursor-default font-medium text-muted"
        : "font-medium text-night hover:bg-surface",
  );
  const content = (
    <>
      <NavIcon
        name={link.icon}
        className={cn(
          "h-5 w-5 shrink-0",
          active ? "text-brand-frost" : "text-slate-500",
        )}
      />
      {collapsed ? (
        <SidebarTooltip>
          {link.label}
          {link.lockedHint && ` · ${link.lockedHint.toLowerCase()}`}
        </SidebarTooltip>
      ) : (
        <>
          <span className="min-w-0 flex-1">
            <span className="block truncate">{link.label}</span>
            {link.lockedHint && (
              <span className="block text-[11px] leading-tight font-normal text-muted">
                {link.lockedHint}
              </span>
            )}
          </span>
          {link.badge && (
            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-ink">
              <span className="sr-only">Setoran berikutnya: </span>
              {link.badge}
            </span>
          )}
        </>
      )}
    </>
  );

  if (locked) {
    return (
      <span
        aria-disabled="true"
        aria-label={collapsed ? link.label : undefined}
        tabIndex={collapsed ? 0 : undefined}
        className={className}
      >
        {content}
      </span>
    );
  }

  if (link.external) {
    return (
      <ExternalLink
        href={link.href!}
        srHint="WhatsApp, tab baru"
        aria-label={
          collapsed ? `${link.label} (WhatsApp, tab baru)` : undefined
        }
        className={className}
      >
        {content}
      </ExternalLink>
    );
  }

  return (
    <Link
      href={link.href!}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? link.label : undefined}
      className={className}
    >
      {content}
    </Link>
  );
}
