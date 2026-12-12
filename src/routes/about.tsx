import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { PublicLayout, PageHero } from "@/components/site/PublicLayout";
import { About, AboutIntro, Objectives, Impact } from "@/components/site/Sections";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead({
      title: "من نحن | مبادرة إثمار",
      description: "رؤية إثمار ورسالتها وأهدافها في تعزيز الوعي المالي",
      path: "/about",
    }),
  component: Page,
});

function Page() {
  return (
    <PublicLayout>
      <PageHero
        eyebrow="من نحن"
        title="مبادرة طلابية تصنع وعيًا ماليًا"
        text="رؤية إثمار ورسالتها وأهدافها في تعزيز الوعي المالي"
      />
      <AboutIntro />
      <About />
      <Objectives />
      <Impact />
    </PublicLayout>
  );
}
