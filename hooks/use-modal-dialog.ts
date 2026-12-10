"use client";

import * as React from "react";

let scrollLocks = 0;
let restore: (() => void) | null = null;

function lockPageScroll(): () => void {
  if (scrollLocks === 0) {
    const root = document.documentElement;
    const previous = {
      overflow: root.style.overflow,
      paddingRight: root.style.paddingRight,
    };

    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    restore = () => {
      root.style.overflow = previous.overflow;
      root.style.paddingRight = previous.paddingRight;
    };
  }
  scrollLocks += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLocks -= 1;
    if (scrollLocks === 0) {
      restore?.();
      restore = null;
    }
  };
}

export function useModalDialog(open: boolean) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    return lockPageScroll();
  }, [open]);

  return dialogRef;
}

export function closeOnBackdropClick(onClose: () => void) {
  return (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };
}
