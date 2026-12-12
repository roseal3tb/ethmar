import { createFileRoute, notFound, useNavigate, useRouter } from "@tanstack/react-router";
import { CertificateModal } from "@/components/site/FeaturedCertificate";
import {
  certificateImage,
  certificatePath,
  featuredPeriod,
  findFeaturedMonth,
  findHonoree,
} from "@/data/featured";
import { pageHead } from "@/lib/seo";
import { consumeOpenedInPage } from "@/lib/featured-nav";

// A single certificate: its own address, so a shared link previews this person's certificate.
export const Route = createFileRoute("/featured/$period/$id")({
  beforeLoad: ({ params }) => {
    const month = findFeaturedMonth(params.period);
    if (!month || !findHonoree(month, params.id)) throw notFound();
  },
  head: ({ params }) => {
    const month = findFeaturedMonth(params.period)!;
    const person = findHonoree(month, params.id)!;
    const period = featuredPeriod(month);
    const role =
      person.group === "committee"
        ? "من اللجان المتميّزة"
        : person.title || "من الأعضاء المتميّزين";
    return pageHead({
      title: `شهادة تكريم — ${person.name} | متميّزو إثمار ${period}`,
      description: `${person.name}، ${role} في مبادرة إثمار لشهر ${period}.`,
      path: certificatePath(month, person.id),
      image: certificateImage(month, person.id),
      imageAlt: `شهادة تكريم ${person.name} — متميّزو إثمار ${period}`,
      imageSize: { width: 1600, height: 900 },
    });
  },
  component: Certificate,
});

function Certificate() {
  const { period, id } = Route.useParams();
  const navigate = useNavigate();
  const router = useRouter();
  const month = findFeaturedMonth(period)!;
  const person = findHonoree(month, id)!;
  return (
    <CertificateModal
      key={`${period}/${id}`}
      person={person}
      month={month}
      onClose={() => {
        // Opened from the page: step back, so Back and Close do the same thing.
        if (consumeOpenedInPage()) router.history.back();
        else
          void navigate({
            to: "/featured/$period",
            params: { period },
            replace: true,
            resetScroll: false,
          });
      }}
    />
  );
}
