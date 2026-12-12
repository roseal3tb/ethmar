import { describe, expect, it } from "vitest";
import { resolvePortalOrigin } from "../../supabase/functions/_shared/origin.ts";

const fallback = "https://ethmarspp.vercel.app";

describe("emailed link origin", () => {
  it("keeps the production origin", () => {
    expect(resolvePortalOrigin("https://ethmarspp.vercel.app", { fallback })).toBe(fallback);
  });

  it("never follows a look-alike Vercel project", () => {
    for (const o of [
      "https://ethmarspp-evil.vercel.app",
      "https://ethmarspp-git-main-someone.vercel.app",
      "https://ethmarspp.vercel.app.evil.com",
      "https://evil.com",
    ])
      expect(resolvePortalOrigin(o, { fallback })).toBe(fallback);
  });

  it("accepts only origins the operators listed", () => {
    const extra = ["https://ethmarspp-git-dev-team.vercel.app"];
    expect(resolvePortalOrigin(extra[0], { fallback, extra })).toBe(extra[0]);
    expect(resolvePortalOrigin("https://ethmarspp-other.vercel.app", { fallback, extra })).toBe(
      fallback,
    );
  });

  it("allows a local dev server only when switched on", () => {
    expect(resolvePortalOrigin("http://localhost:5173", { fallback })).toBe(fallback);
    expect(resolvePortalOrigin("http://localhost:5173", { fallback, allowLocal: true })).toBe(
      "http://localhost:5173",
    );
  });

  it("falls back when there is no origin", () => {
    expect(resolvePortalOrigin(null, { fallback })).toBe(fallback);
  });
});
