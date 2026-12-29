import { describe, expect, it } from "vitest";
import { buildProxyHeaders, pickClientIp } from "@/lib/api/client-ip";

const h = (init: Record<string, string>) => new Headers(init);

describe("pickClientIp", () => {
  it("mengutamakan x-real-ip", () => {
    expect(
      pickClientIp(
        h({ "x-real-ip": "203.0.113.7", "x-forwarded-for": "198.51.100.1" }),
      ),
    ).toBe("203.0.113.7");
  });

  it("memakai entri pertama x-forwarded-for", () => {
    expect(
      pickClientIp(h({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" })),
    ).toBe("198.51.100.1");
  });

  it("menerima IPv6", () => {
    expect(pickClientIp(h({ "x-real-ip": "2001:db8::1" }))).toBe("2001:db8::1");
  });

  it("mengabaikan nilai yang bukan IP", () => {
    expect(pickClientIp(h({ "x-real-ip": "<script>" }))).toBeNull();
    expect(pickClientIp(h({}))).toBeNull();
  });
});

describe("buildProxyHeaders", () => {
  it("mengirim IP dan rahasia bila keduanya ada", () => {
    expect(buildProxyHeaders("203.0.113.7", "s".repeat(32))).toEqual({
      "X-Client-IP": "203.0.113.7",
      "X-Proxy-Secret": "s".repeat(32),
    });
  });

  it("kosong bila IP atau rahasia tidak ada", () => {
    expect(buildProxyHeaders(null, "s".repeat(32))).toEqual({});
    expect(buildProxyHeaders("203.0.113.7", null)).toEqual({});
  });
});
