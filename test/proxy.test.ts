import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";
import { SESSION_COOKIE } from "@/lib/server/session-cookie";

function request(path: string, withSession = false) {
  const req = new NextRequest(new URL(path, "http://localhost:3000"));
  if (withSession) req.cookies.set(SESSION_COOKIE, "1|token");
  return req;
}

const location = (response: Response) => response.headers.get("location");

describe("proxy", () => {
  it("halaman penabung tanpa sesi → login dengan ?next", () => {
    const response = proxy(request("/tabungan/baru?paket=plus"));
    expect(location(response)).toBe(
      "http://localhost:3000/login?next=%2Ftabungan%2Fbaru%3Fpaket%3Dplus",
    );
  });

  it("halaman penabung dengan sesi → diteruskan", () => {
    const response = proxy(request("/dashboard", true));
    expect(location(response)).toBeNull();
  });

  it("login/register saat sudah masuk → dashboard", () => {
    expect(location(proxy(request("/login", true)))).toBe(
      "http://localhost:3000/dashboard",
    );
    expect(location(proxy(request("/register", true)))).toBe(
      "http://localhost:3000/dashboard",
    );
    expect(location(proxy(request("/register/rekap", true)))).toBe(
      "http://localhost:3000/dashboard",
    );
  });

  it("lupa kata sandi: hanya untuk tamu; reset dari tautan email tetap terbuka", () => {
    expect(location(proxy(request("/lupa-kata-sandi", true)))).toBe(
      "http://localhost:3000/dashboard",
    );
    expect(location(proxy(request("/lupa-kata-sandi")))).toBeNull();
    expect(
      location(proxy(request("/reset-password?token=a&email=b"))),
    ).toBeNull();
  });

  it("register/login saat sudah masuk dengan ?next → ikuti next", () => {
    const next = encodeURIComponent("/tabungan/baru?paket=medium");
    expect(location(proxy(request(`/register?next=${next}`, true)))).toBe(
      "http://localhost:3000/tabungan/baru?paket=medium",
    );
    expect(location(proxy(request("/login?next=%2Fqurban%2F1", true)))).toBe(
      "http://localhost:3000/qurban/1",
    );
  });

  it.each([
    "https://situs-penipu.com",
    "//situs-penipu.com",
    "/\\situs-penipu.com",
    "/login",
    "/register?next=/dashboard",
    "/\t/situs-penipu.com",
  ])("next tidak aman (%s) → dashboard", (next) => {
    const path = `/login?next=${encodeURIComponent(next)}`;
    expect(location(proxy(request(path, true)))).toBe(
      "http://localhost:3000/dashboard",
    );
  });

  it("login tanpa sesi → tampil", () => {
    expect(location(proxy(request("/login")))).toBeNull();
  });

  it.each(["/akun", "/tabungan/setor?x=1"])(
    "halaman member baru %s juga dijaga",
    (path) => {
      expect(location(proxy(request(path)))).toMatch(/\/login\?next=/);
    },
  );
});
