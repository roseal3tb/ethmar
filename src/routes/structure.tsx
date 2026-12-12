import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { PublicLayout, PageHero } from "@/components/site/PublicLayout";
import { StructureTree } from "@/components/site/Structure";
import { structureTerm } from "@/data/site";

const title = "مثمرينا | مبادرة إثمار";
const description = "مثمرينا: قيادة مبادرة إثمار ولجانها وفرق العمل وقادتها";

export const Route = createFileRoute("/structure")({
  head: () => pageHead({ title: title, description: description, path: "/structure" }),
  component: Page,
});

function Page() {
  return (
    <PublicLayout>
      <PageHero
        eyebrow="مثمرينا"
        title="مثمرينا"
        text={`الأشخاص خلف إثمار، واللجان والفرق التي تصنع الأثر · هيكلة ${structureTerm}`}
      />
      <StructureTree />
    </PublicLayout>
  );
}
