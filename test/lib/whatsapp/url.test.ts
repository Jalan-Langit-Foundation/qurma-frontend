import { describe, expect, it } from "vitest";
import { buildWhatsappUrl } from "@/lib/whatsapp/url";

describe("buildWhatsappUrl", () => {
  it("tanpa pesan → tautan chat polos", () => {
    expect(buildWhatsappUrl()).toMatch(/^https:\/\/wa\.me\/\d*$/);
  });

  it("pesan di-encode ke ?text=", () => {
    const url = buildWhatsappUrl("Halo Teh Ayu,\nID: TRX-1 & 2");
    expect(url).toMatch(/^https:\/\/wa\.me\/\d*\?text=/);
    expect(decodeURIComponent(url.split("?text=")[1]!)).toBe(
      "Halo Teh Ayu,\nID: TRX-1 & 2",
    );
  });
});
