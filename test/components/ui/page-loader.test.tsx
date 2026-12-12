import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PageLoader } from "@/components/ui/page-loader";

const nav = vi.hoisted(() => ({ pathname: "/dashboard" }));

vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(),
}));

function App() {
  return (
    <>
      <PageLoader />
      <a href="/tabungan/jadwal" onClick={(event) => event.preventDefault()}>
        Jadwal
      </a>
    </>
  );
}

const overlay = () => screen.queryByRole("status");

describe("PageLoader", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    nav.pathname = "/dashboard";
  });
  afterEach(() => vi.useRealTimers());

  it("muncul bila navigasi lambat, hilang begitu rute berganti", () => {
    const { rerender } = render(<App />);
    fireEvent.click(screen.getByText("Jadwal"));
    act(() => vi.advanceTimersByTime(200));
    expect(overlay()).toHaveClass("opacity-100");

    nav.pathname = "/tabungan/jadwal";
    rerender(<App />);
    expect(overlay()).toHaveClass("opacity-0", "pointer-events-none");
  });

  it("tidak muncul bila rute sudah berganti sebelum jeda tampil", () => {
    const { rerender } = render(<App />);
    fireEvent.click(screen.getByText("Jadwal"));
    nav.pathname = "/tabungan/jadwal";
    rerender(<App />);
    act(() => vi.advanceTimersByTime(200));
    expect(overlay()).toBeNull();
  });

  it("tidak muncul lagi saat kembali ke rute asal", () => {
    const { rerender } = render(<App />);
    fireEvent.click(screen.getByText("Jadwal"));
    act(() => vi.advanceTimersByTime(200));

    nav.pathname = "/tabungan/jadwal";
    rerender(<App />);
    nav.pathname = "/dashboard";
    rerender(<App />);
    expect(overlay()).toHaveClass("opacity-0", "pointer-events-none");
  });

  it("tidak tertahan bila navigasi tidak pernah selesai", () => {
    render(<App />);
    fireEvent.click(screen.getByText("Jadwal"));
    act(() => vi.advanceTimersByTime(200));
    expect(overlay()).toHaveClass("opacity-100");
    act(() => vi.advanceTimersByTime(10_000));
    expect(overlay()).toHaveClass("opacity-0");
  });
});
