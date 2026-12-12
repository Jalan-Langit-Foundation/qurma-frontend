"use client";

import { ErrorView, MAIN_CONTENT_ID } from "@/components/layout";
import { ROUTES } from "@/config/navigation";

import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <head>
        <title>Terjadi kendala | QURMA</title>
        <meta name="robots" content="noindex" />
      </head>
      <body className="flex min-h-screen flex-col">
        <main id={MAIN_CONTENT_ID} className="flex flex-1">
          <ErrorView
            error={error}
            reset={reset}
            secondaryAction={{ label: "Kembali ke Beranda", href: ROUTES.home }}
          />
        </main>
      </body>
    </html>
  );
}
