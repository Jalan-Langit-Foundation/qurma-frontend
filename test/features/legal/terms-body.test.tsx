import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TermsBody } from "@/features/legal/components/terms-body";
import { buildTerms } from "@/features/legal/lib/terms";
import { FALLBACK_PACKAGES } from "@/features/packages";
import { FALLBACK_SCHEDULE, getPaymentDeadline } from "@/features/program";

const terms = buildTerms({
  packages: FALLBACK_PACKAGES,
  paymentDeadline: getPaymentDeadline(FALLBACK_SCHEDULE),
  schedule: FALLBACK_SCHEDULE,
  websiteRegistration: true,
});

describe("TermsBody: kartu Identitas Penyelenggara", () => {
  it("menampilkan kontak sebagai tautan, website memakai domain resmi", () => {
    render(<TermsBody terms={terms} />);

    expect(
      screen.getByRole("heading", { name: "Identitas Penyelenggara" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "jalanlangitfoundation@gmail.com" }),
    ).toHaveAttribute("href", "mailto:jalanlangitfoundation@gmail.com");
    expect(
      screen.getByRole("link", { name: "qurma.jalanlangitfoundation.id" }),
    ).toHaveAttribute("href", "https://qurma.jalanlangitfoundation.id");
    expect(
      screen.getByRole("link", { name: /Jl\. Saturnus Tengah I No\. 1/ }),
    ).toHaveAttribute("target", "_blank");
    expect(document.body.textContent).not.toMatch(/vercel\.app/);
  });
});
