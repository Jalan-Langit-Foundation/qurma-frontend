import { describe, expect, it } from "vitest";
import { formatPhoneDisplay, toFullPhone, toLocalPhone } from "@/lib/phone";

describe("toLocalPhone", () => {
  it.each([
    ["081234567890", "81234567890"],
    ["6281234567890", "81234567890"],
    ["+62 812-3456-7890", "81234567890"],
    ["81234567890", "81234567890"],
    ["", ""],
  ])("%j → %j", (input, expected) => {
    expect(toLocalPhone(input)).toBe(expected);
  });
});

describe("toFullPhone", () => {
  it("menambahkan 62 di depan bagian lokal", () => {
    expect(toFullPhone("812 3456 7890")).toBe("6281234567890");
  });

  it("menempel nomor lengkap (08…/+62…) tetap jadi 62…", () => {
    expect(toFullPhone("081234567890")).toBe("6281234567890");
    expect(toFullPhone("+6281234567890")).toBe("6281234567890");
  });

  it("mengetik 62 manual tidak membuat kolom mendadak kosong", () => {
    expect(toFullPhone("6")).toBe("626");
    expect(toFullPhone("62")).toBe("6262");
    expect(toFullPhone("628")).toBe("628");
    expect(toFullPhone("62812")).toBe("62812");
  });

  it("bagian lokal dibatasi 12 digit (tempel nomor kepanjangan)", () => {
    expect(toFullPhone("81234567890123456")).toBe("62812345678901");
  });

  it("kosong tetap kosong (validasi 'wajib diisi' yang menangani)", () => {
    expect(toFullPhone("")).toBe("");
    expect(toFullPhone("0")).toBe("");
  });
});

describe("formatPhoneDisplay", () => {
  it("menampilkan nomor dengan kode negara dan jeda", () => {
    expect(formatPhoneDisplay("081234567890")).toBe("+62 812 3456 7890");
    expect(formatPhoneDisplay("6281234567890")).toBe("+62 812 3456 7890");
    expect(formatPhoneDisplay("")).toBe("");
  });
});
