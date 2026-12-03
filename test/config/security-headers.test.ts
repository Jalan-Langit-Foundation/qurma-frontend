import { describe, expect, it } from "vitest";
import {
  buildContentSecurityPolicy,
  buildSecurityHeaders,
  toOrigin,
} from "@/config/security-headers";

const production = {
  isDev: false,
  isHttps: true,
  isVercelPreview: false,
  apiOrigin: "https://api.jalanlangitfoundation.id",
};

const directive = (csp: string, name: string) =>
  csp
    .split("; ")
    .find((part) => part.startsWith(`${name} `))
    ?.slice(name.length + 1)
    .split(" ") ?? [];

const headerValue = (headers: { key: string; value: string }[], key: string) =>
  headers.find((header) => header.key === key)?.value;

describe("security headers", () => {
  it("memasang header wajib", () => {
    const headers = buildSecurityHeaders(production);
    expect(headerValue(headers, "X-Frame-Options")).toBe("DENY");
    expect(headerValue(headers, "X-Content-Type-Options")).toBe("nosniff");
    expect(headerValue(headers, "Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin",
    );
    expect(headerValue(headers, "Strict-Transport-Security")).toMatch(
      /^max-age=63072000/,
    );
    expect(headerValue(headers, "Permissions-Policy")).toContain("camera=()");
  });

  it("website tidak bisa disisipkan di situs lain", () => {
    const csp = buildContentSecurityPolicy(production);
    expect(directive(csp, "frame-ancestors")).toEqual(["'none'"]);
    expect(directive(csp, "object-src")).toEqual(["'none'"]);
    expect(directive(csp, "base-uri")).toEqual(["'self'"]);
    expect(directive(csp, "form-action")).toEqual(["'self'"]);
  });

  it("mengizinkan YouTube untuk aftermovie dan storage backend untuk foto laporan", () => {
    const csp = buildContentSecurityPolicy(production);
    expect(directive(csp, "frame-src")).toContain(
      "https://www.youtube-nocookie.com",
    );
    expect(directive(csp, "img-src")).toContain(
      "https://api.jalanlangitfoundation.id",
    );
  });

  it("production: tanpa eval, dengan upgrade-insecure-requests", () => {
    const csp = buildContentSecurityPolicy(production);
    expect(directive(csp, "script-src")).not.toContain("'unsafe-eval'");
    expect(csp).toContain("upgrade-insecure-requests");
  });

  it("development: eval & websocket untuk hot reload, tanpa HSTS", () => {
    const options = { ...production, isDev: true };
    const csp = buildContentSecurityPolicy(options);
    expect(directive(csp, "script-src")).toContain("'unsafe-eval'");
    expect(directive(csp, "connect-src")).toContain("ws:");
    expect(csp).not.toContain("upgrade-insecure-requests");
    expect(
      headerValue(buildSecurityHeaders(options), "Strict-Transport-Security"),
    ).toBeUndefined();
  });

  it("tanpa HTTPS (next start lokal/E2E): tanpa HSTS & upgrade-insecure-requests", () => {
    const options = { ...production, isHttps: false };
    expect(buildContentSecurityPolicy(options)).not.toContain(
      "upgrade-insecure-requests",
    );
    expect(
      headerValue(buildSecurityHeaders(options), "Strict-Transport-Security"),
    ).toBeUndefined();
  });

  it("preview Vercel mengizinkan toolbar vercel.live", () => {
    const csp = buildContentSecurityPolicy({
      ...production,
      isVercelPreview: true,
    });
    expect(directive(csp, "script-src")).toContain("https://vercel.live");
    expect(directive(csp, "frame-src")).toContain("https://vercel.live");
  });

  it("toOrigin mengambil origin dari API_BASE_URL", () => {
    expect(toOrigin("https://api.contoh.id/api")).toBe("https://api.contoh.id");
    expect(toOrigin("http://127.0.0.1:8099/api")).toBe("http://127.0.0.1:8099");
    expect(toOrigin("bukan-url")).toBeNull();
    expect(toOrigin(undefined)).toBeNull();
  });
});
