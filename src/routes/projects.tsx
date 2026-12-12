import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { PublicLayout, PageHero } from "@/components/site/PublicLayout";
import { Projects } from "@/components/site/Sections";

export const Route = createFileRoute("/projects")({
  head: () =>
    pageHead({
      title: "مشاريعنا | مبادرة إثمار",
      description: "خمسة مشاريع تربط الطلاب بعالم المال والتقنية المالية",
      path: "/projects",
    }),
  component: Page,
});

function Page() {
  return (
    <PublicLayout>
      <PageHero
        eyebrow="مشاريعنا"
        title="مشاريع إثمار"
        text="خمسة مشاريع تربط الطلاب بعالم المال والتقنية المالية"
      />
      <Projects withHead={false} />
    </PublicLayout>
  );
}
