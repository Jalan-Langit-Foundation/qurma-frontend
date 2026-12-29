"use client";

import { suggestEmail } from "@/lib/email-suggest";

export function EmailSuggestion({
  email,
  onAccept,
}: {
  email: string;
  onAccept: (suggestion: string) => void;
}) {
  const suggestion = suggestEmail(email);
  if (!suggestion) return null;

  return (
    <p
      aria-live="polite"
      className="mt-1.5 font-body text-xs leading-relaxed text-amber-800"
    >
      Maksud Anda{" "}
      <span className="font-semibold wrap-anywhere">{suggestion}</span>?{" "}
      <button
        type="button"
        onClick={() => onAccept(suggestion)}
        className="rounded font-semibold text-brand-strong underline underline-offset-2 focus-ring"
      >
        Ya, perbaiki
      </button>
    </p>
  );
}
