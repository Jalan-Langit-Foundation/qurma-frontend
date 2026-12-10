import { describe, expect, it } from "vitest";
import { resolveEnrollmentWindow } from "@/features/program/lib/enrollment-window";

const deadline = "2026-11-25";

describe("resolveEnrollmentWindow", () => {
  it("saklar .env mati → belum dibuka, apa pun kata backend", () => {
    expect(resolveEnrollmentWindow(false, { open: true, deadline })).toEqual({
      state: "not_opened",
    });
  });

  it("backend: batas pendaftaran lewat → ditutup beserta tanggalnya", () => {
    expect(resolveEnrollmentWindow(true, { open: false, deadline })).toEqual({
      state: "closed",
      deadline,
    });
  });

  it("backend: masih dibuka → terbuka", () => {
    expect(resolveEnrollmentWindow(true, { open: true, deadline })).toEqual({
      state: "open",
    });
  });

  it("API gagal → tetap terbuka (backend menolak saat submit bila sudah tutup)", () => {
    expect(resolveEnrollmentWindow(true, null)).toEqual({ state: "open" });
  });
});
