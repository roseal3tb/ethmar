import { Link } from "@tanstack/react-router";
import { ArrowLeft, Award } from "lucide-react";
import { featuredMonth } from "@/data/featured";

export function FeaturedBanner() {
  const month = featuredMonth?.monthName.trim();
  return (
    <Link
      to="/featured"
      className="group relative mt-5 flex w-full max-w-2xl items-center gap-3 overflow-hidden rounded-2xl border border-ivory/20 bg-ivory/5 px-4 py-3.5 text-ivory backdrop-blur-md transition hover:-translate-y-0.5 hover:border-gold/60 hover:bg-ivory/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold motion-reduce:transform-none sm:gap-4 sm:px-5"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold sm:size-12">
        <Award className="size-6" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-extrabold leading-snug text-ivory sm:text-lg">
          {month ? `متميزين شهر ${month}` : "متميزين إثمار"}
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-ivory/75 sm:text-sm">
          تعرّف على اللجان والقادة والأعضاء المتميزين
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2 border-s border-ivory/15 ps-3 text-mint sm:ps-4">
        <span className="hidden text-sm font-bold sm:inline">اكتشف</span>
        <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-1 motion-reduce:transform-none" aria-hidden />
      </span>
    </Link>
  );
}
