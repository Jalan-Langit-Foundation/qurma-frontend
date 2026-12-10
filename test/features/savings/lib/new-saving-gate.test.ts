import { describe, expect, it } from "vitest";
import {
  continueNewSavingHref,
  resolveNewSavingGate,
} from "@/features/savings/lib/new-saving-gate";

describe("resolveNewSavingGate", () => {
  it("tabungan berjalan tidak bisa membuat baru, walau ?lanjut=1", () => {
    expect(resolveNewSavingGate("active", false)).toBe("in_progress");
    expect(resolveNewSavingGate("overdue", true)).toBe("in_progress");
  });

  it("tabungan lunas → konfirmasi dulu, lalu form", () => {
    expect(resolveNewSavingGate("completed", false)).toBe("completed");
    expect(resolveNewSavingGate("completed", true)).toBe("form");
  });

  it("belum punya atau dibatalkan → langsung form", () => {
    expect(resolveNewSavingGate(null, false)).toBe("form");
    expect(resolveNewSavingGate("cancelled", false)).toBe("form");
  });
});

describe("continueNewSavingHref", () => {
  it("membawa paket pilihan beranda", () => {
    expect(continueNewSavingHref("standar")).toBe(
      "/tabungan/baru?paket=standar&lanjut=1",
    );
    expect(continueNewSavingHref(null)).toBe("/tabungan/baru?lanjut=1");
  });
});
