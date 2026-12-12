import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { FeaturedSpotlight } from "@/components/site/FeaturedSpotlight";
import { PublicLayout } from "@/components/site/PublicLayout";
import { About, Hero, Impact, Objectives, Partners, Projects } from "@/components/site/Sections";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: "مبادرة إثمار | صناعة جيل واعٍ ومتمكن ماليًا",
      description: "إثمار، المبادرة الطلابية الأولى في جامعة الملك سعود لتعزيز الوعي المالي",
      path: "/",
    }),
  component: Index,
});

function Index() {
  return (
    <PublicLayout>
      <Hero />
      <FeaturedSpotlight />
      <Impact />
      <About />
      <Objectives />
      <Projects />
      <Partners />
    </PublicLayout>
  );
}
