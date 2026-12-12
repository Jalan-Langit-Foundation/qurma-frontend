"use client";

import * as React from "react";
import { closeOnBackdropClick, useModalDialog } from "@/hooks/use-modal-dialog";

export function MobileDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const dialogRef = useModalDialog(open);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Menu penabung"
      onClose={onClose}
      onClick={closeOnBackdropClick(onClose)}
      className="m-0 h-dvh max-h-dvh w-[min(312px,calc(100vw-48px))] max-w-none rounded-r-3xl bg-white p-0 shadow-pop backdrop:bg-night/45 open:animate-drawer-in lg:hidden"
    >
      {children}
    </dialog>
  );
}
