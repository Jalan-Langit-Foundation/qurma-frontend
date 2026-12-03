import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { X } from "lucide-react";
import {
  buttonClassName,
  iconButtonClassName,
} from "@/components/ui/button-styles";
import { IconButton } from "@/components/ui/icon-button";

describe("IconButton", () => {
  it("punya nama aksesibel dan ikon disembunyikan dari pembaca layar", () => {
    render(<IconButton label="Tutup menu" icon={<X data-testid="ikon" />} />);
    const button = screen.getByRole("button", { name: "Tutup menu" });
    expect(button).toHaveAttribute("type", "button");
    expect(screen.getByTestId("ikon")).toHaveAttribute("aria-hidden", "true");
  });

  it("meneruskan klik dan atribut ARIA", async () => {
    const onClick = vi.fn();
    render(
      <IconButton
        label="Ciutkan sidebar"
        icon={<X />}
        aria-expanded
        onClick={onClick}
      />,
    );
    const button = screen.getByRole("button", { name: "Ciutkan sidebar" });
    expect(button).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("ukuran 44px untuk tombol menu (target sentuh)", () => {
    expect(iconButtonClassName({ size: "xl" })).toContain("h-11 w-11");
    expect(iconButtonClassName({ variant: "on-dark" })).toContain(
      "focus-visible:ring-brand-sky",
    );
  });
});

describe("buttonClassName varian baru", () => {
  it("destructive-soft & line memakai pill-sm 44px", () => {
    expect(
      buttonClassName({ variant: "destructive-soft", size: "pill-sm" }),
    ).toMatch(/bg-red-50.*min-h-11/);
    expect(buttonClassName({ variant: "line", size: "pill-sm" })).toContain(
      "border-line",
    );
  });

  it("className bisa menimpa bentuk (tailwind-merge)", () => {
    const classes = buttonClassName({ size: "md", className: "rounded-xl" });
    expect(classes).toContain("rounded-xl");
    expect(classes).not.toContain("rounded-full");
  });
});
