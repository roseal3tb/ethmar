import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpLeft, Star, Trophy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { featuredMonth, featuredPeriod, type FeaturedPerson } from "@/data/featured";
import { Reveal } from "./Reveal";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * "ثمار الشهر" — the month's honourees on the home page.
 * The leaders fan out like a hand of medal cards; the full list lives on /featured.
 */
export function FeaturedSpotlight() {
  const month = featuredMonth;
  const [spread, setSpread] = useState(false);
  const [shown, setShown] = useState(false);
  const reduce = useReducedMotion();
  if (!month || (!month.people.length && !month.departments.length)) return null;

  const period = featuredPeriod(month);
  const leaders = month.people.filter((p) => p.group === "leader" || p.group === "deputy");
  const members = month.people.filter((p) => p.group === "member");
  const hand = (leaders.length ? leaders : month.people).slice(0, 5);
  const mid = (hand.length - 1) / 2;

  const counts = [
    { n: month.departments.length, label: "لجان متميزة" },
    { n: leaders.length, label: "قادة ونواب" },
    { n: members.length, label: "أعضاء" },
  ].filter((c) => c.n > 0);

  return (
    <section id="featured" className="relative mx-auto max-w-7xl px-5 py-24 md:py-28">
      <div className="relative overflow-hidden rounded-[2.5rem] border border-gold/20 bg-[radial-gradient(90%_120%_at_15%_100%,rgb(198_164_92/0.14),transparent_60%),radial-gradient(70%_90%_at_100%_0%,rgb(143_217_179/0.08),transparent_60%),#06261d] px-6 py-14 md:px-14 md:py-16">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(198_164_92/0.18)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:linear-gradient(to_left,black,transparent_60%)]"
          aria-hidden
        />
        <div className="relative grid items-center gap-14 lg:grid-cols-2">
          <div>
            <Reveal>
              <p className="flex items-center gap-2 text-sm font-bold text-gold">
                <span className="h-px w-8 bg-gold" aria-hidden />
                ثمار الشهر
              </p>
              <h2 className="mt-3 text-balance font-display text-3xl font-black leading-tight text-ivory md:text-5xl">
                {period ? `متميزو شهر ${period}` : "متميزو إثمار"}
              </h2>
              <p className="mt-5 max-w-md leading-loose text-ivory/70">
                كل شهر تُثمر جهود فريق إثمار، وهؤلاء من أثمر عطاؤهم هذا الشهر. إنجازك يستحق أن يُرى،
                احتفِ بتميّزك وشارك شهادتك.
              </p>
            </Reveal>

            {counts.length > 0 && (
              <Reveal delay={0.1}>
                <dl className="mt-8 grid max-w-md grid-cols-3 gap-3">
                  {counts.map((c) => (
                    <div
                      key={c.label}
                      className="rounded-2xl border border-mint/10 bg-ivory/[0.03] px-4 py-3"
                    >
                      <dt className="text-xs text-mint/70">{c.label}</dt>
                      <dd className="mt-0.5 font-display text-2xl font-black text-ivory">{c.n}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}

            {month.departments.length > 0 && (
              <Reveal delay={0.15}>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {month.departments.map((d) => (
                    <li
                      key={d.name}
                      className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 text-sm font-bold text-gold"
                    >
                      <Trophy className="size-3.5" aria-hidden />
                      {d.name}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            <Reveal delay={0.2}>
              <Button asChild variant="hero" size="xl" className="mt-10 h-13 px-7 text-base">
                <Link to="/featured">
                  اعرض كل المتميزين <ArrowUpLeft />
                </Link>
              </Button>
            </Reveal>
          </div>

          {/* the hand of medal cards */}
          <motion.div
            className="relative mx-auto -my-6 h-[22rem] w-full max-w-md origin-center scale-[0.78] [perspective:1200px] sm:my-0 sm:h-[24rem] sm:scale-100"
            onViewportEnter={() => setShown(true)}
            viewport={{ once: true, margin: "-80px" }}
            onPointerEnter={() => setSpread(true)}
            onPointerLeave={() => setSpread(false)}
            onFocus={() => setSpread(true)}
            onBlur={() => setSpread(false)}
          >
            <div
              className="absolute inset-x-[10%] bottom-2 h-10 rounded-[50%] bg-black/40 blur-2xl"
              aria-hidden
            />
            {hand.map((p, i) => {
              const k = i - mid;
              const angle = k * (spread ? 13 : 8);
              const x = k * (spread ? 62 : 34);
              return (
                <motion.a
                  key={p.id}
                  href={`/featured?c=${encodeURIComponent(p.id)}`}
                  className="absolute bottom-10 left-1/2 block w-44 origin-bottom focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                  style={{ zIndex: 10 - Math.round(Math.abs(k) * 2), marginLeft: "-5.5rem" }}
                  initial={reduce ? false : { opacity: 0, y: 80, x: 0, rotate: 0 }}
                  animate={
                    shown || reduce
                      ? { opacity: 1, y: Math.abs(k) * (spread ? 10 : 6), x, rotate: angle }
                      : { opacity: 0, y: 80, x: 0, rotate: 0 }
                  }
                  whileHover={reduce ? {} : { y: -18, scale: 1.04, zIndex: 20 }}
                  transition={{ duration: 0.7, ease, delay: spread ? 0 : 0.08 * i }}
                  aria-label={`${p.name}، ${p.title}`}
                >
                  <MedalCard person={p} />
                </motion.a>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function MedalCard({ person }: { person: FeaturedPerson }) {
  const [failed, setFailed] = useState(false);
  const initial = person.name.trim().charAt(0);
  return (
    <span className="relative flex aspect-[3/4] flex-col items-center overflow-hidden rounded-[1.5rem] border border-gold/30 bg-[linear-gradient(160deg,#0f4535,#06261d_70%)] px-3 pb-5 pt-6 text-center shadow-[0_30px_60px_-30px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(246_245_239/0.08)]">
      <span
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold/70 to-transparent"
        aria-hidden
      />
      <span className="relative grid size-16 place-items-center rounded-full bg-[conic-gradient(from_200deg,#c6a45c,#f1dfae,#9c7a3a,#c6a45c)] p-[2px]">
        <span className="grid size-full place-items-center overflow-hidden rounded-full bg-emerald font-display text-2xl font-black text-gold">
          {person.photo && !failed ? (
            <img
              src={person.photo}
              alt=""
              loading="lazy"
              onError={() => setFailed(true)}
              className="size-full object-cover"
            />
          ) : (
            initial
          )}
        </span>
        <span className="absolute -bottom-1 -end-1 grid size-6 place-items-center rounded-full bg-gold text-deep shadow">
          <Star className="size-3.5 fill-current" aria-hidden />
        </span>
      </span>
      <span className="mt-4 font-display text-base font-extrabold leading-snug text-ivory">
        {person.name}
      </span>
      <span className={cn("mt-1.5 line-clamp-2 text-xs leading-relaxed text-mint/70")}>
        {person.title}
      </span>
      <span className="mt-auto inline-flex items-center gap-1 text-[0.7rem] font-bold text-gold/90">
        الشهادة
        <ArrowUpLeft className="size-3" aria-hidden />
      </span>
    </span>
  );
}
