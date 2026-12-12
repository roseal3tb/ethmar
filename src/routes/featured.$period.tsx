import { Link, Outlet, createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { PageHero, PublicLayout } from "@/components/site/PublicLayout";
import { FeaturedMembers } from "@/components/site/FeaturedMembers";
import { featuredMonths, featuredPeriod, findFeaturedMonth } from "@/data/featured";
import { markOpenedInPage } from "@/lib/featured-nav";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

// One month of recognition. Its certificates open as a child route (/featured/<period>/<id>),
// so each certificate has its own address, link preview and browser history entry.
export const Route = createFileRoute("/featured/$period")({
  beforeLoad: ({ params }) => {
    if (!findFeaturedMonth(params.period)) throw notFound();
  },
  head: ({ params, matches }) => {
    const month = findFeaturedMonth(params.period);
    const period = featuredPeriod(month);
    const head = pageHead({
      title: `متميّزو إثمار — ${period} | مبادرة إثمار`,
      description: `اللجان والقادة والأعضاء المتميّزون في مبادرة إثمار لشهر ${period}.`,
      path: `/featured/${params.period}`,
    });
    // With a certificate open, the certificate route supplies the canonical address instead.
    const certificateOpen = matches.some((m) => (m.routeId as string) === "/featured/$period/$id");
    return certificateOpen ? { meta: head.meta } : head;
  },
  component: MonthPage,
});

function MonthPage() {
  const { period } = Route.useParams();
  const navigate = useNavigate();
  const month = findFeaturedMonth(period)!;
  return (
    <PublicLayout>
      <PageHero
        eyebrow="المتميّزون"
        title={`متميّزو شهر ${featuredPeriod(month)}`}
        text="إنجازك يستحق أن يُرى، احتفِ بتميّزك وشارك شهادتك."
      />
      {featuredMonths.length > 1 && (
        <nav aria-label="أشهر التكريم" className="mx-auto -mt-6 mb-10 max-w-7xl px-5">
          <ul className="flex flex-wrap justify-center gap-2">
            {featuredMonths.map((m) => (
              <li key={m.period}>
                <Link
                  to="/featured/$period"
                  params={{ period: m.period }}
                  aria-current={m.period === period ? "page" : undefined}
                  className={cn(
                    "inline-flex rounded-full border px-4 py-1.5 text-sm transition",
                    m.period === period
                      ? "border-gold bg-gold/15 font-bold text-gold"
                      : "border-ivory/15 text-ivory/75 hover:border-gold/50 hover:text-ivory",
                  )}
                >
                  {featuredPeriod(m)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <FeaturedMembers
        month={month}
        onOpen={(id) => {
          markOpenedInPage();
          void navigate({
            to: "/featured/$period/$id",
            params: { period, id },
            resetScroll: false,
          });
        }}
      />
      <Outlet />
    </PublicLayout>
  );
}
