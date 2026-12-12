import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { PublicLayout, PageHero } from "@/components/site/PublicLayout";
import { Partners } from "@/components/site/Sections";

export const Route = createFileRoute("/partners")({
  head: () =>
    pageHead({
      title: "شركاء النجاح | مبادرة إثمار",
      description: "الجهات التي شاركت إثمار في صناعة الأثر",
      path: "/partners",
    }),
  component: Page,
});

function Page() {
  return (
    <PublicLayout>
      <PageHero
        eyebrow="شركاء النجاح"
        title="شركاء صنعوا الأثر معنا"
        text="الجهات التي شاركت إثمار في صناعة الأثر"
      />
      <Partners withHead={false} />
    </PublicLayout>
  );
}
