"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, PanelLeft, Sparkles, X } from "lucide-react";
import { BrandLogo } from "@/components/layout";
import { IconButton } from "@/components/ui/icon-button";
import { ROUTES } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useMemberSidebar } from "../hooks/use-member-sidebar";
import type { SidebarModel } from "../lib/sidebar-model";
import { Avatar, DrawerAccountPanel, SidebarAccountMenu } from "./account-menu";
import { BrandMark } from "./brand-mark";
import { MobileDrawer } from "./mobile-drawer";
import { NavSections } from "./nav-sections";
import { SidebarTooltip } from "./sidebar-tooltip";
import { UpgradePromoCard } from "./upgrade-promo-card";

export function MemberSidebar({
  user,
  sections,
  promo,
  initialCollapsed,
}: SidebarModel) {
  const {
    pathname,
    collapsed,
    toggleCollapsed,
    drawerOpen,
    openDrawer,
    closeDrawer,
    visiblePromo,
    mobilePromo,
    dismissPromo,
  } = useMemberSidebar({ promo, initialCollapsed });
  const sidebarId = React.useId();

  return (
    <>
      {/* Ponsel & tablet: bar atas + drawer */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-white pr-3 pl-2 lg:hidden">
        <IconButton
          label="Buka menu"
          icon={<Menu className="h-6 w-6" />}
          variant="ghost"
          size="xl"
          onClick={openDrawer}
          aria-expanded={drawerOpen}
        />
        <Link
          href={ROUTES.dashboard}
          aria-label="Ringkasan tabungan QURMA"
          className="flex h-11 flex-1 items-center rounded-xl focus-ring"
        >
          <BrandLogo eager className="h-7" />
        </Link>
        <Link
          href={ROUTES.account}
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          {/* Teks sr-only, bukan aria-label: inisial yang terlihat tidak dibacakan */}
          <span className="sr-only">Pengaturan akun {user.name}</span>
          <Avatar name={user.name} className="h-9 w-9 text-[13px]" />
        </Link>
      </header>

      {mobilePromo && (
        <div className="px-3 pt-4 sm:px-5 lg:hidden">
          <UpgradePromoCard
            promo={mobilePromo}
            onDismiss={dismissPromo}
            compact
          />
        </div>
      )}

      <MobileDrawer open={drawerOpen} onClose={closeDrawer}>
        <div className="flex h-full flex-col gap-5 px-4 pt-4 pb-7">
          <div className="flex items-center justify-between">
            <BrandLogo className="h-7" />
            <IconButton
              label="Tutup menu"
              icon={<X className="h-5 w-5" />}
              variant="surface"
              size="xl"
              onClick={closeDrawer}
            />
          </div>
          <NavSections
            sections={sections}
            pathname={pathname}
            onNavigate={closeDrawer}
          />
          <div className="mt-auto flex flex-col gap-3">
            {visiblePromo && (
              <UpgradePromoCard
                promo={visiblePromo}
                onDismiss={dismissPromo}
                compact
              />
            )}
            <DrawerAccountPanel
              name={user.name}
              email={user.email}
              onNavigate={closeDrawer}
            />
          </div>
        </div>
      </MobileDrawer>

      {/* Desktop: sidebar tetap di kiri */}
      <aside
        id={sidebarId}
        aria-label="Sidebar"
        className={cn(
          "sticky top-4 z-20 m-4 mr-0 hidden h-[calc(100dvh-2rem)] shrink-0 flex-col gap-[18px] rounded-3xl border border-slate-200/70 bg-white px-3 py-4 transition-[width] duration-200 lg:flex",
          collapsed ? "w-[84px]" : "w-[272px]",
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-2",
            collapsed && "flex-col",
          )}
        >
          <Link
            href={ROUTES.dashboard}
            aria-label="Ringkasan tabungan QURMA"
            className="flex items-center rounded-xl p-1 focus-ring"
          >
            {collapsed ? <BrandMark /> : <BrandLogo eager className="h-8" />}
          </Link>
          <IconButton
            label={collapsed ? "Buka sidebar" : "Ciutkan sidebar"}
            icon={<PanelLeft className="h-5 w-5" />}
            variant="surface"
            size="lg"
            onClick={toggleCollapsed}
            aria-expanded={!collapsed}
            aria-controls={sidebarId}
          />
        </div>

        <div
          className={cn(
            "-mx-1 min-h-0 flex-1 px-1",
            !collapsed && "overflow-y-auto",
          )}
        >
          <NavSections
            sections={sections}
            pathname={pathname}
            collapsed={collapsed}
          />
        </div>

        <div className="flex flex-col gap-3">
          {visiblePromo &&
            (collapsed ? (
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-label={`Penawaran: naik ke ${visiblePromo.toName}. Buka sidebar untuk melihat`}
                className="group/nav relative mx-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-night text-brand-frost transition-colors hover:bg-night/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <Sparkles className="h-5 w-5" aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-brand"
                />
                <SidebarTooltip>Naik ke {visiblePromo.toName}</SidebarTooltip>
              </button>
            ) : (
              <UpgradePromoCard promo={visiblePromo} onDismiss={dismissPromo} />
            ))}
          <hr className="border-slate-100" />
          <SidebarAccountMenu
            name={user.name}
            email={user.email}
            collapsed={collapsed}
          />
        </div>
      </aside>
    </>
  );
}
