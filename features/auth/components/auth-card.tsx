import * as React from "react";
import { AuthFrame } from "./auth-frame";
import { AuthTabs, type AuthMode } from "./auth-tabs";

interface AuthCardProps {
  mode: AuthMode;
  title: string;
  description: string;
  next: string | null;
  size?: "sm" | "md";
  /** Konten tepat di bawah tab, mis. indikator langkah pendaftaran */
  steps?: React.ReactNode;
  children: React.ReactNode;
}

/** Form masuk/daftar: bingkai akun + tab Masuk/Daftar. */
export function AuthCard({
  mode,
  title,
  description,
  next,
  size,
  steps,
  children,
}: AuthCardProps) {
  return (
    <AuthFrame
      title={title}
      description={description}
      size={size}
      header={
        <>
          <AuthTabs mode={mode} next={next} />
          {steps}
        </>
      }
    >
      {children}
    </AuthFrame>
  );
}
