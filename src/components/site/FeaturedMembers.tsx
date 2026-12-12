import { useState } from "react";
import { Award, Sparkles, Star, Trophy } from "lucide-react";
import { groupMembers, type FeaturedMonth, type FeaturedPerson } from "@/data/featured";
import { initials } from "@/lib/arabic";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

function Avatar({ person, size }: { person: FeaturedPerson; size: "lg" | "md" }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={cn(
        "relative grid place-items-center rounded-full border-2 border-gold bg-emerald font-display font-black text-mint",
        size === "lg" ? "size-[4.5rem] text-xl" : "size-14 text-lg",
      )}
    >
      {person.photo && !failed ? (
        <img
          src={person.photo}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full rounded-full object-cover"
        />
      ) : (
        <span aria-hidden>{initials(person.name)}</span>
      )}
      <span className="absolute -bottom-1 -end-1 grid size-5 place-items-center rounded-full bg-gold text-deep">
        <Star className="size-3 fill-current" aria-hidden />
      </span>
    </span>
  );
}

function CertificateHint() {
  return (
    <span className="mt-auto flex items-center gap-1 text-xs font-bold text-gold">
      <Award className="size-4" aria-hidden />
      الشهادة
    </span>
  );
}

/** Leaders: a gold frame and the title as a chip, so the tier reads before the names do. */
function LeaderCard({ person, onOpen }: { person: FeaturedPerson; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full w-full flex-col items-center gap-3 rounded-2xl border border-gold/45 bg-gradient-to-b from-gold/[0.09] to-ivory/[0.03] px-3 py-6 text-center transition hover:-translate-y-1 hover:border-gold hover:from-gold/[0.14] focus-visible:outline-2 focus-visible:outline-gold"
    >
      <Avatar person={person} size="lg" />
      <span className="font-display text-base font-extrabold text-ivory">{person.name}</span>
      <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[11px] leading-snug text-gold">
        {person.title}
      </span>
      <CertificateHint />
    </button>
  );
}

/** Members: the calmer card. */
function MemberCard({ person, onOpen }: { person: FeaturedPerson; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full w-full flex-col items-center gap-3 rounded-2xl border border-ivory/10 bg-ivory/[0.04] px-3 py-6 text-center transition hover:-translate-y-1 hover:border-gold/60 hover:bg-ivory/[0.07] focus-visible:outline-2 focus-visible:outline-gold"
    >
      <Avatar person={person} size="md" />
      <span className="font-bold text-ivory">{person.name}</span>
      <CertificateHint />
    </button>
  );
}

function Grid({
  title,
  people,
  leaders,
  onOpen,
}: {
  title?: string;
  people: FeaturedPerson[];
  leaders?: boolean;
  onOpen: (person: FeaturedPerson) => void;
}) {
  if (!people.length) return null;
  return (
    <div className="mt-8">
      {title && <h3 className="text-center text-sm font-bold text-gold">{title}</h3>}
      <div className="mx-auto mt-5 flex max-w-5xl flex-wrap justify-center gap-3 sm:gap-4">
        {people.map((person, i) => (
          <Reveal
            key={person.id}
            delay={(i % 4) * 0.05}
            className="flex basis-[calc(50%-0.375rem)] sm:basis-[calc(33.333%-0.667rem)] lg:basis-[calc(25%-0.75rem)]"
          >
            {leaders ? (
              <LeaderCard person={person} onOpen={() => onOpen(person)} />
            ) : (
              <MemberCard person={person} onOpen={() => onOpen(person)} />
            )}
          </Reveal>
        ))}
      </div>
    </div>
  );
}

function SectionHead({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Star;
  title: string;
  description: string;
}) {
  return (
    <Reveal>
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="grid size-12 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
          <Icon className="size-6" aria-hidden />
        </span>
        <h2 className="font-display text-2xl font-extrabold text-ivory sm:text-3xl">{title}</h2>
        <p className="text-sm leading-relaxed text-mint/75">{description}</p>
      </div>
    </Reveal>
  );
}

export function FeaturedEmpty() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 pt-4">
      <div className="mx-auto max-w-lg rounded-3xl border border-gold/25 bg-ivory/[0.04] p-10 text-center">
        <Trophy aria-hidden className="mx-auto mb-4 size-10 text-gold" />
        <h2 className="font-display text-2xl font-bold text-ivory">متميّزو إثمار</h2>
        <p className="mt-3 leading-relaxed text-mint/75">
          سيُعلَن عن المتميّزين هنا بعد اعتماد الأسماء.
        </p>
      </div>
    </section>
  );
}

/** One month of recognition: committees, then leaders, then members by committee. */
export function FeaturedMembers({
  month,
  onOpen,
}: {
  month: FeaturedMonth;
  onOpen: (id: string) => void;
}) {
  if (!month.people.length && !month.departments.length) return <FeaturedEmpty />;
  const leaders = month.people.filter((p) => p.group === "leader" || p.group === "deputy");
  const members = groupMembers(month.people);
  return (
    <section className="mx-auto max-w-7xl space-y-16 px-5 pb-24 pt-4 sm:space-y-20">
      {month.departments.length > 0 && (
        <div>
          <SectionHead
            icon={Trophy}
            title="اللجان المتميّزة"
            description="لجان تميّزت بأدائها وجهودها خلال الشهر."
          />
          {/* Top tier: the largest cards on the page, all the same width. */}
          <div className="mx-auto mt-8 grid max-w-4xl gap-4 sm:grid-cols-3">
            {month.departments.map((d) => (
              <Reveal key={d.name} className="flex">
                <article className="flex w-full flex-col items-center gap-3 rounded-3xl border border-gold/50 bg-gradient-to-b from-gold/[0.12] to-ivory/[0.03] px-5 py-8 text-center">
                  <span className="grid size-16 place-items-center rounded-full border border-gold/50 bg-gold/10">
                    <Trophy className="size-8 text-gold" aria-hidden />
                  </span>
                  <h3 className="font-display text-lg font-extrabold text-ivory">{d.name}</h3>
                  <span className="text-xs text-gold/90">لجنة متميّزة</span>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      )}
      {leaders.length > 0 && (
        <div>
          <SectionHead
            icon={Sparkles}
            title="القادة المتميّزون"
            description="قادة ونواب صنعوا الأثر بجهودهم والتزامهم."
          />
          <Grid people={leaders} leaders onOpen={(p) => onOpen(p.id)} />
        </div>
      )}
      {members.length > 0 && (
        <div>
          <SectionHead
            icon={Star}
            title="الأعضاء المتميّزون"
            description="أعضاء قدّموا جهودًا تستحق الاحتفاء."
          />
          {members.map((g) => (
            <Grid key={g.name} title={g.name} people={g.members} onOpen={(p) => onOpen(p.id)} />
          ))}
        </div>
      )}
    </section>
  );
}
