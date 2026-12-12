import { supabaseApi } from "./supabase-api";
import type { PortalApi } from "./types";

/** Offline preview data (no Supabase): VITE_PORTAL_MOCK=1, or ?mock in tests. */
// Dot access on purpose: Vite replaces these with literals at build time, so in production this is
// `false` and the preview API (with its sample data) is removed from the bundle entirely.
export const usingMock =
  import.meta.env.VITE_PORTAL_MOCK === "1" || import.meta.env.MODE === "test";

// The preview API is loaded on demand, so its sample data never ships in the production bundle.
const loadMock = () => import("./mock-api").then((m) => m.mockApi);

function lazyMockApi(): PortalApi {
  return new Proxy({} as PortalApi, {
    get(_target, prop: string) {
      if (prop === "onAuthChange") {
        return (cb: (userId: string | null) => void) => {
          let off: () => void = () => undefined;
          let stopped = false;
          void loadMock().then((m) => {
            if (!stopped) off = m.onAuthChange(cb);
          });
          return () => {
            stopped = true;
            off();
          };
        };
      }
      return async (...args: unknown[]) => {
        const m = (await loadMock()) as unknown as Record<string, (...a: unknown[]) => unknown>;
        const fn = m[prop];
        if (typeof fn !== "function") throw new Error(`mock api has no ${prop}`);
        return fn.apply(m, args);
      };
    },
  });
}

export const api: PortalApi = usingMock ? lazyMockApi() : supabaseApi;
