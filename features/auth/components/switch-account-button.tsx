"use client";

import * as React from "react";
import { LogoutDialog } from "./logout-button";

export function SwitchAccountButton({ email }: { email: string }) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <p className="text-center font-body text-xs leading-relaxed text-muted">
        Masuk sebagai{" "}
        <span className="font-semibold text-body wrap-anywhere">{email}</span>.{" "}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded font-semibold text-brand-strong underline-offset-2 hover:underline focus-ring"
        >
          Keluar / ganti akun
        </button>
      </p>
      <LogoutDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
