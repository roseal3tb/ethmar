import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { PageHero, PublicLayout } from "@/components/site/PublicLayout";

function NotFoundComponent() {
  return (
    <PublicLayout>
      <PageHero
        eyebrow="الصفحة غير موجودة"
        title="لم نجد هذه الصفحة"
        text="ربما تغيّر الرابط أو انتهت صلاحيته. هذه أقرب الصفحات إلى ما تبحث عنه:"
      />
      <section className="mx-auto flex max-w-7xl flex-wrap gap-3 px-5 pb-24 pt-4">
        {[
          { to: "/" as const, label: "الرئيسية" },
          { to: "/featured" as const, label: "المتميّزون" },
          { to: "/structure" as const, label: "مثمرينا" },
          { to: "/projects" as const, label: "مشاريعنا" },
        ].map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className="inline-flex items-center rounded-full border border-ivory/15 bg-ivory/[0.04] px-5 py-2.5 font-bold text-ivory transition hover:border-gold/60 hover:text-gold"
          >
            {l.label}
          </Link>
        ))}
      </section>
    </PublicLayout>
  );
}

// After a new deploy, a tab that was already open may ask for script files that no longer exist
// (or were requested mid-switch). One automatic reload picks up the new version; the guard stops loops.
const RELOAD_KEY = "ethmar-chunk-reload";
function isChunkError(error: unknown) {
  const msg = String((error as Error | null)?.message ?? error);
  return /dynamically imported module|Importing a module script failed|Loading chunk|preload/i.test(
    msg,
  );
}
function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < 30_000) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // storage unavailable: still try once
  }
  window.location.reload();
  return true;
}
if (typeof window !== "undefined") {
  window.addEventListener("vite:preloadError", (e) => {
    if (reloadOnce()) e.preventDefault();
  });
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const chunk = isChunkError(error);
  useEffect(() => {
    if (chunk && reloadOnce()) return;
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error, chunk]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">تعذّر فتح الصفحة</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {chunk
            ? "صدر تحديث جديد للموقع. حدّث الصفحة لتظهر لك النسخة الجديدة."
            : "حدث خطأ من جهتنا. حاول مرة أخرى أو عُد إلى الصفحة الرئيسية."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              if (chunk) {
                window.location.reload();
                return;
              }
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {chunk ? "تحديث الصفحة" : "حاول مرة أخرى"}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            الرئيسية
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Site-wide defaults only. Each content route sets its own title, description, canonical
    // address and preview image through pageHead() in src/lib/seo.ts.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "مبادرة إثمار | جامعة الملك سعود" },
      { name: "description", content: "مبادرة إثمار للتوعية المالية في جامعة الملك سعود" },
      { name: "author", content: "مبادرة إثمار" },
      { name: "theme-color", content: "#031F19" },
      { name: "twitter:site", content: "@ETHMAR_SPP" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster position="top-center" dir="rtl" />
    </QueryClientProvider>
  );
}
