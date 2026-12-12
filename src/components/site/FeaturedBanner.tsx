import { Link } from "@tanstack/react-router";
import { ArrowUpLeft } from "lucide-react";
import { featuredMonth } from "@/data/featured";

/** Small gold chip in the hero that points to this month's honourees. */
export function FeaturedBanner() {
  const month = featuredMonth?.monthName.trim();
  return (
    <Link
      to="/featured"
      className="group inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 py-1 pe-3 ps-1 text-sm font-bold text-gold transition hover:border-gold hover:bg-gold/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
    >
      <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-black text-deep">جديد</span>
      {month ? `متميزو شهر ${month}` : "متميزو إثمار"}
      <ArrowUpLeft
        className="size-4 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
        aria-hidden
      />
    </Link>
  );
}
