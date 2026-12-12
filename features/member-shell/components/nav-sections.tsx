import * as React from "react";
import {
  isMemberNavLinkActive,
  type MemberNavSection,
} from "../lib/member-nav";
import { NavItem } from "./nav-item";

export function NavSections({
  sections,
  pathname,
  collapsed = false,
  onNavigate,
}: {
  sections: MemberNavSection[];
  pathname: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Menu penabung" className="flex flex-col gap-3.5">
      {sections.map((section) => (
        <div key={section.label} className="flex flex-col gap-0.5">
          {collapsed ? (
            <hr className="mx-2.5 my-1 border-slate-200 first:hidden" />
          ) : (
            <p className="mb-1.5 px-3 font-heading text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
              {section.label}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {section.links.map((link) => (
              <li key={link.id}>
                <NavItem
                  link={link}
                  active={isMemberNavLinkActive(link, pathname)}
                  collapsed={collapsed}
                  onNavigate={onNavigate}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
