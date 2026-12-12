/**
 * Chooses the site address used in emailed links. Links that carry a sign-in token must only ever
 * point at an address the initiative controls, so the caller's `Origin` header is accepted only
 * when it EXACTLY matches the production site or an origin listed by the operators. There is no
 * wildcard: anyone can create a Vercel project named "ethmarspp-something".
 *
 * Pure function (no Deno APIs), so it can be unit-tested from the web app's test suite.
 */
export function resolvePortalOrigin(
  origin: string | null | undefined,
  opts: { fallback: string; extra?: string[]; allowLocal?: boolean },
): string {
  const o = (origin ?? "").trim().replace(/\/$/, "");
  const fallback = opts.fallback.replace(/\/$/, "");
  if (!o) return fallback;
  const allowed = new Set([
    fallback,
    ...(opts.extra ?? []).map((x) => x.trim().replace(/\/$/, "")),
  ]);
  if (allowed.has(o)) return o;
  if (opts.allowLocal && /^http:\/\/(localhost|127\.0\.0\.1):\d{2,5}$/.test(o)) return o;
  return fallback;
}
