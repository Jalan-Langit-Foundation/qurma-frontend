import { describe, expect, it } from "vitest";
import {
  isQurbanFor,
  mudhohiFieldsSchema,
  QURBAN_FOR_LABELS,
  QURBAN_FOR_OPTIONS,
  refineMudhohiName,
  resolveMudhohiName,
} from "@/features/savings/lib/mudhohi";

const schema = mudhohiFieldsSchema.superRefine(refineMudhohiName);

describe("pilihan atas nama qurban (arahan Direktur 8 Des 2026)", () => {
  it("dua pilihan: atas nama sendiri & orang lain", () => {
    expect(QURBAN_FOR_OPTIONS.map((option) => option.label)).toEqual([
      "Berqurban atas nama sendiri",
      "Berqurban atas nama orang lain",
    ]);
    expect(QURBAN_FOR_LABELS.self).toBe("Atas nama sendiri");
    expect(isQurbanFor("other")).toBe(true);
    expect(isQurbanFor("lainnya")).toBe(false);
  });

  it("atas nama sendiri → nama mudhohi = nama pendaftar", () => {
    expect(resolveMudhohiName("self", " Budi Santoso ", "Siti")).toBe(
      "Budi Santoso",
    );
  });

  it("atas nama orang lain → nama mudhohi dari kolom terpisah", () => {
    expect(resolveMudhohiName("other", "Budi Santoso", " Siti Aminah ")).toBe(
      "Siti Aminah",
    );
  });

  it("orang lain wajib mengisi nama mudhohi yang valid", () => {
    const empty = schema.safeParse({ qurban_for: "other", mudhohi_name: " " });
    expect(empty.success).toBe(false);
    expect(empty.error?.issues[0]).toMatchObject({
      path: ["mudhohi_name"],
      message: "Nama mudhohi wajib diisi",
    });

    expect(
      schema.safeParse({ qurban_for: "other", mudhohi_name: "Siti <b>" })
        .success,
    ).toBe(false);
    expect(
      schema.safeParse({ qurban_for: "other", mudhohi_name: "Siti Aminah" })
        .success,
    ).toBe(true);
  });

  it("atas nama sendiri tidak memvalidasi kolom nama mudhohi", () => {
    expect(
      schema.safeParse({ qurban_for: "self", mudhohi_name: "" }).success,
    ).toBe(true);
  });
});
