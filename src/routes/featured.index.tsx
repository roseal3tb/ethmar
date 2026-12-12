import { createFileRoute, redirect } from "@tanstack/react-router";
import { PageHero, PublicLayout } from "@/components/site/PublicLayout";
import { FeaturedEmpty } from "@/components/site/FeaturedMembers";
import { LEGACY_SHARE_PERIOD, latestFeaturedMonth } from "@/data/featured";
import { pageHead } from "@/lib/seo";

// /featured shows the newest month. Links shared before months had their own pages
// (/featured?c=<id>) belong to November 2026 and keep opening that same certificate.
export const Route = createFileRoute("/featured/")({
  validateSearch: (search: Record<string, unknown>): { c?: string } =>
    typeof search["c"] === "string" && search["c"] ? { c: search["c"] } : {},
  beforeLoad: ({ search }) => {
    if (search.c)
      throw redirect({
        to: "/featured/$period/$id",
        params: { period: LEGACY_SHARE_PERIOD, id: search.c },
        statusCode: 301,
      });
    if (latestFeaturedMonth)
      throw redirect({
        to: "/featured/$period",
        params: { period: latestFeaturedMonth.period },
      });
  },
  head: () =>
    pageHead({
      title: "متميّزو إثمار | مبادرة إثمار",
      description: "تعرّف على اللجان والقادة والأعضاء المتميّزين في مبادرة إثمار.",
      path: "/featured",
    }),
  component: Empty,
});

function Empty() {
  return (
    <PublicLayout>
      <PageHero eyebrow="المتميّزون" title="متميّزو إثمار" />
      <FeaturedEmpty />
    </PublicLayout>
  );
}
