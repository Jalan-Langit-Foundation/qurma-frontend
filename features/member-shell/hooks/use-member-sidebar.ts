"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/config/navigation";
import { dismissUpgradePromoAction } from "../actions";
import { sidebarCookieValue } from "../lib/sidebar";
import type { SidebarModel } from "../lib/sidebar-model";

export function useMemberSidebar({
  promo,
  initialCollapsed,
}: Pick<SidebarModel, "promo" | "initialCollapsed">) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(initialCollapsed);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [promoVisible, setPromoVisible] = React.useState(promo !== null);
  const [, startTransition] = React.useTransition();

  const [lastPathname, setLastPathname] = React.useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setDrawerOpen(false);
  }

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = sidebarCookieValue(next);
  };

  const dismissPromo = () => {
    setPromoVisible(false);
    startTransition(() => dismissUpgradePromoAction());
  };

  const visiblePromo = promoVisible ? promo : null;

  return {
    pathname,
    collapsed,
    toggleCollapsed,
    drawerOpen,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
    visiblePromo,

    mobilePromo: pathname === ROUTES.dashboard ? visiblePromo : null,
    dismissPromo,
  };
}
