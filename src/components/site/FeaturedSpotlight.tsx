import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpLeft, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { featuredPeriod, latestFeaturedMonth, type FeaturedPerson } from "@/data/featured";
import { Reveal } from "./Reveal";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * "ثمار الشهر" — the month's honourees on the home page.
 * A closed hand of medal cards; a click fans the whole hand out (and closes it again).
 * The full list and certificates live on /featured.
 */
export function FeaturedSpotlight() {
  const month = latestFeaturedMonth;
  // a mouse fans the cards on hover; touch and keyboard toggle them with a press
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const pressedBy = useRef("");
  const [shown, setShown] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  if (!month || !month.people.length) return null;

  const period = featuredPeriod(month);
  const leaders = month.people.filter((p) => p.group === "leader" || p.group === "deputy");
  const spread = open || hover;
  const hand = (leaders.length ? leaders : month.people).slice(0, 5);
  const mid = (hand.length - 1) / 2;

  return (
    <section id="featured" className="relative mx-auto max-w-7xl px-5 pt-10 md:pt-14">
      <div className="relative overflow-hidden rounded-[2rem] border border-gold/20 bg-[radial-gradient(90%_120%_at_15%_100%,rgb(198_164_92/0.14),transparent_60%),radial-gradient(70%_90%_at_100%_0%,rgb(143_217_179/0.08),transparent_60%),#06261d] px-6 py-8 md:px-12 md:py-6">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(198_164_92/0.18)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:linear-gradient(to_left,black,transparent_60%)]"
          aria-hidden
        />
        <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto] md:gap-10">
          <div>
            <Reveal>
              <p className="flex items-center gap-2 text-sm font-bold text-gold">
                <span className="h-px w-8 bg-gold" aria-hidden />
                ثمار الشهر
              </p>
              <h2 className="mt-2 font-display text-2xl font-black leading-tight text-ivory md:text-3xl">
                {period ? `متميزو شهر ${period}` : "متميزو إثمار"}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ivory/65">
                إنجازك يستحق أن يُرى، احتفِ بتميّزك وشارك شهادتك.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <Button asChild variant="hero" size="xl" className="mt-5 h-11 px-6 text-sm">
                <Link to="/featured">
                  اعرض كل المتميزين <ArrowUpLeft />
                </Link>
              </Button>
            </Reveal>
          </div>

          {/* the hand of medal cards — one click fans them all out */}
          <motion.button
            type="button"
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
            onPointerDown={(e) => {
              pressedBy.current = e.pointerType;
            }}
            onClick={() => {
              if (pressedBy.current !== "mouse") setOpen((o) => !o);
              pressedBy.current = "";
            }}
            aria-pressed={spread}
            aria-label={spread ? "ضمّ البطاقات" : "افرد البطاقات"}
            onViewportEnter={() => setShown(true)}
            viewport={{ once: true, margin: "-80px" }}
            className="relative mx-auto block h-56 w-full max-w-[20rem] cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold md:w-[26rem] md:max-w-none"
          >
            <span
              className="absolute inset-x-[15%] bottom-1 h-6 rounded-[50%] bg-black/40 blur-xl"
              aria-hidden
            />
            {hand.map((p, i) => {
              const k = i - mid;
              const fan = spread
                ? { x: k * (narrow ? 36 : 54), y: Math.abs(k) * 7, rotate: k * (narrow ? 11 : 13) }
                : { x: k * 18, y: Math.abs(k) * 3, rotate: k * 6 };
              return (
                <motion.span
                  key={p.id}
                  className="absolute bottom-7 left-1/2 block w-28 origin-bottom"
                  style={{ zIndex: 10 - Math.round(Math.abs(k) * 2), marginLeft: "-3.5rem" }}
                  initial={reduce ? false : { opacity: 0, y: 80, x: 0, rotate: 0 }}
                  animate={
                    shown || reduce
                      ? { opacity: 1, ...fan }
                      : { opacity: 0, y: 80, x: 0, rotate: 0 }
                  }
                  transition={{ duration: 0.7, ease, delay: shown && !spread ? 0.04 * i : 0 }}
                  aria-hidden
                >
                  <MedalCard person={p} />
                </motion.span>
              );
            })}
          </motion.button>
        </div>
      </div>
    </section>
  );
}

function MedalCard({ person }: { person: FeaturedPerson }) {
  const [failed, setFailed] = useState(false);
  const initial = person.name.trim().charAt(0);
  return (
    <span className="relative flex aspect-[3/4] flex-col items-center overflow-hidden rounded-2xl border border-gold/30 bg-[linear-gradient(160deg,#0f4535,#06261d_70%)] px-2 pb-3 pt-4 text-center shadow-[0_30px_60px_-30px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(246_245_239/0.08)]">
      <span
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold/70 to-transparent"
        aria-hidden
      />
      <span className="relative grid size-11 place-items-center rounded-full bg-[conic-gradient(from_200deg,#c6a45c,#f1dfae,#9c7a3a,#c6a45c)] p-[2px]">
        <span className="grid size-full place-items-center overflow-hidden rounded-full bg-emerald font-display text-lg font-black text-gold">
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
        <span className="absolute -bottom-1 -end-1 grid size-4 place-items-center rounded-full bg-gold text-deep shadow">
          <Star className="size-2.5 fill-current" aria-hidden />
        </span>
      </span>
      <span className="mt-2.5 font-display text-xs font-extrabold leading-snug text-ivory">
        {person.name}
      </span>
      <span className="mt-1 line-clamp-2 text-[0.6rem] leading-relaxed text-mint/70">
        {person.title}
      </span>
    </span>
  );
}
