import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFrame } from "@/features/auth/components/auth-frame";

const TABS = { name: "Masuk atau daftar" };

describe("AuthFrame & AuthCard", () => {
  it("AuthFrame: bingkai saja, tanpa tab Masuk/Daftar", () => {
    render(
      <AuthFrame
        title="Konfirmasi setoran awal"
        description="Unggah bukti."
        header={<p>Langkah 4 dari 4</p>}
      >
        <p>isi</p>
      </AuthFrame>,
    );
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Konfirmasi setoran awal",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Langkah 4 dari 4")).toBeInTheDocument();
    expect(screen.queryByRole("navigation", TABS)).toBeNull();
  });

  it("AuthCard: tab Masuk/Daftar membawa ?next", () => {
    render(
      <AuthCard
        mode="login"
        next="/tabungan/jadwal"
        title="Masuk"
        description=""
      >
        <p>form</p>
      </AuthCard>,
    );
    const tabs = screen.getByRole("navigation", TABS);
    expect(tabs).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Daftar" })).toHaveAttribute(
      "href",
      expect.stringContaining("next="),
    );
  });
});
