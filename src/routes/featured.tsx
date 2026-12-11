import { createFileRoute } from "@tanstack/react-router";
import { PageHero, PublicLayout } from "@/components/site/PublicLayout";
import { FeaturedMembers } from "@/components/site/FeaturedMembers";
import { featuredMonth, featuredPeriod } from "@/data/featured";

const title = "متميزين إثمار | مبادرة إثمار";
const description = "تعرّف على الإدارات والقادة والأعضاء المتميزين في مبادرة إثمار.";

export const Route = createFileRoute("/featured")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Page,
});

function Page() {
  const period = featuredPeriod(featuredMonth);
  return (
    <PublicLayout>
      <PageHero
        eyebrow="المتميزون"
        title={
          period
            ? `متميزين شهر ${period}`
            : "متميزين إثمار"
        }
        text="إنجازك يستحق أن يُرى، احتفِ بتميّزك وشارك شهادتك."
      />
      <FeaturedMembers />
    </PublicLayout>
  );
}
