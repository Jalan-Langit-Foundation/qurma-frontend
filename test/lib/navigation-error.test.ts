import { describe, expect, it } from "vitest";
import { isNavigationError } from "@/lib/navigation-error";

function withDigest(digest: unknown) {
  return Object.assign(new Error("NEXT_REDIRECT"), { digest });
}

describe("isNavigationError", () => {
  it("mengenali redirect() dari server action", () => {
    expect(
      isNavigationError(withDigest("NEXT_REDIRECT;push;/dashboard;307;")),
    ).toBe(true);
  });

  it("mengenali notFound()", () => {
    expect(isNavigationError(withDigest("NEXT_HTTP_ERROR_FALLBACK;404"))).toBe(
      true,
    );
  });

  it("menolak error biasa dan nilai non-objek", () => {
    expect(isNavigationError(new TypeError("Failed to fetch"))).toBe(false);
    expect(isNavigationError(withDigest(1247082671))).toBe(false);
    expect(isNavigationError("NEXT_REDIRECT")).toBe(false);
    expect(isNavigationError(null)).toBe(false);
  });
});
