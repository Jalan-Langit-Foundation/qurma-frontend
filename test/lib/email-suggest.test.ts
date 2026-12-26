import { describe, expect, it } from "vitest";
import { suggestEmail } from "@/lib/email-suggest";

describe("suggestEmail", () => {
  it.each([
    ["siti@gmial.com", "siti@gmail.com"],
    ["siti@gmai.com", "siti@gmail.com"],
    ["siti@gmail.con", "siti@gmail.com"],
    ["siti@gmail.co", "siti@gmail.com"],
    ["Siti@GMAIL.COM ", null],
    ["budi@yaho.com", "budi@yahoo.com"],
    ["budi@yahoo.co.di", "budi@yahoo.co.id"],
    ["budi@hotmial.com", "budi@hotmail.com"],
    ["budi@outlok.com", "budi@outlook.com"],
  ])("%s → %s", (input, expected) => {
    expect(suggestEmail(input)).toBe(expected);
  });

  it("tidak menebak untuk domain lain yang sah", () => {
    expect(suggestEmail("asep@jalanlangit.id")).toBeNull();
    expect(suggestEmail("asep@student.telkomuniversity.ac.id")).toBeNull();
    expect(suggestEmail("asep@mail.com")).toBeNull();
  });

  it("abaikan isian yang belum lengkap", () => {
    expect(suggestEmail("siti")).toBeNull();
    expect(suggestEmail("siti@")).toBeNull();
    expect(suggestEmail("@gmail.com")).toBeNull();
  });
});
