import * as React from "react";
import { MAIN_CONTENT_ID, SkipLink } from "@/components/layout";
import { SITE_CONFIG } from "@/config/site";
import { cn } from "@/lib/utils";
import { AuthTopBar } from "./auth-top-bar";

interface AuthFrameProps {
  title: string;
  description: string;
  size?: "sm" | "md";
  /** Konten di atas judul, mis. tab Masuk/Daftar atau indikator langkah */
  header?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Bingkai halaman akun: top bar, kartu putih di tengah, dan footer.
 * Dipakai form masuk/daftar (lewat AuthCard) dan halaman aktivasi akun.
 */
export function AuthFrame({
  title,
  description,
  size = "sm",
  header,
  children,
}: AuthFrameProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <SkipLink />
      <AuthTopBar />

      <main
        id={MAIN_CONTENT_ID}
        className="flex flex-1 justify-center px-3 pt-2 pb-10 sm:px-6 sm:pt-6 sm:pb-14"
      >
        <div
          className={cn(
            "flex h-fit w-full flex-col gap-6 rounded-[28px] bg-white p-5 sm:p-8",
            size === "md" ? "max-w-[640px]" : "max-w-[460px]",
          )}
        >
          {header}

          <div className="space-y-1.5">
            <h1 className="font-heading text-2xl font-semibold text-ink sm:text-[26px]">
              {title}
            </h1>
            <p className="text-sm text-body sm:text-[15px]">{description}</p>
          </div>

          {children}
        </div>
      </main>

      <footer className="pb-6 text-center text-xs text-muted sm:pb-8">
        Program tabungan qurban {SITE_CONFIG.legalName}
      </footer>
    </div>
  );
}
