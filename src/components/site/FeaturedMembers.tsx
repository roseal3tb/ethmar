import { useEffect, useState } from "react";
import { Award, Sparkles, Star, Trophy, User } from "lucide-react";
import { committeeCertificates, featuredMonth, groupMembers, type FeaturedPerson } from "@/data/featured";
import { Reveal } from "./Reveal";
import { CertificateModal } from "./FeaturedCertificate";

function Card({
  person,
  showTitle,
  onOpen,
}: {
  person: FeaturedPerson;
  showTitle: boolean;
  onOpen: () => void;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full w-full flex-col items-center gap-3 rounded-2xl border border-ivory/10 bg-ivory/[0.04] px-3 py-6 text-center transition hover:-translate-y-1 hover:border-gold/60 hover:bg-ivory/[0.07] focus-visible:outline-2 focus-visible:outline-gold"
    >
      <span className="relative grid size-16 place-items-center rounded-full border-2 border-gold bg-emerald text-mint">
        {person.photo && !failed ? (
          <img
            src={person.photo}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
            className="size-full rounded-full object-cover"
          />
        ) : (
          <User className="size-7" aria-hidden />
        )}
        <span className="absolute -bottom-1 -end-1 grid size-5 place-items-center rounded-full bg-gold text-deep">
          <Star className="size-3 fill-current" aria-hidden />
        </span>
      </span>
      <span className="font-bold text-ivory">{person.name}</span>
      {showTitle && <span className="text-xs leading-relaxed text-mint/75">{person.title}</span>}
      <span className="mt-auto flex items-center gap-1 text-xs font-bold text-gold">
        <Award className="size-4" />
        الشهادة
      </span>
    </button>
  );
}

function Group({
  title,
  people,
  showTitle,
  onOpen,
}: {
  title: string;
  people: FeaturedPerson[];
  showTitle: boolean;
  onOpen: (person: FeaturedPerson) => void;
}) {
  if (!people.length) return null;
  return (
    <div className="mt-8">
      <h3 className="text-center text-sm font-bold text-gold">{title}</h3>
      <div className="mx-auto mt-5 flex max-w-5xl flex-wrap justify-center gap-3 sm:gap-4">
        {people.map((person, i) => (
          <Reveal
            key={person.id}
            delay={(i % 4) * 0.05}
            className="flex basis-[calc(50%-0.375rem)] sm:basis-[calc(33.333%-0.667rem)] lg:basis-[calc(25%-0.75rem)]"
          >
            <Card person={person} showTitle={showTitle} onOpen={() => onOpen(person)} />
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

export function FeaturedMembers() {
  const [openId, setOpenId] = useState<string | null>(null);
  const month = featuredMonth;
  useEffect(() => {
    function read() {
      setOpenId(new URLSearchParams(window.location.search).get("c"));
    }
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  function change(id: string | null) {
    setOpenId(id);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("c", id);
    else url.searchParams.delete("c");
    window.history.replaceState(window.history.state, "", url);
  }
  if (!month || (!month.people.length && !month.departments.length))
    return (
      <section className="mx-auto max-w-7xl px-5 pb-20 pt-4">
        <div className="mx-auto max-w-lg rounded-3xl border border-gold/25 bg-ivory/[0.04] p-10 text-center">
          <Trophy aria-hidden className="mx-auto mb-4 size-10 text-gold" />
          <h2 className="font-display text-2xl font-bold text-ivory">متميزين إثمار</h2>
          <p className="mt-3 leading-relaxed text-mint/75">
            سيتم الإعلان عن المتميزين هنا بعد اعتماد الأسماء.
          </p>
        </div>
      </section>
    );
  const leaders = month.people.filter((p) => p.group === "leader" || p.group === "deputy");
  const committees = committeeCertificates(month);
  const members = groupMembers(month.people);
  const person = [...month.people, ...committees].find((p) => p.id === openId);
  return (
    <section className="mx-auto max-w-7xl space-y-16 px-5 pb-24 pt-4 sm:space-y-20">
      {month.departments.length > 0 && (
        <div>
          <SectionHead
            icon={Trophy}
            title="اللجان المميزة"
            description="فرق تميّزت بأدائها وجهودها خلال الشهر."
          />
          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-4">
            {committees.map((c) => (
              <button
                type="button"
                key={c.id}
                onClick={() => change(c.id)}
                className="flex min-w-36 flex-col items-center gap-3 rounded-2xl border border-gold/30 bg-ivory/[0.04] p-6 text-center transition hover:-translate-y-1 hover:border-gold/60 hover:bg-ivory/[0.07] focus-visible:outline-2 focus-visible:outline-gold"
              >
                <Trophy className="size-8 text-gold" aria-hidden />
                <h3 className="font-bold text-ivory">{c.name}</h3>
                <span className="text-xs text-gold">فريق مميز</span>
                <span className="flex items-center gap-1 text-xs font-bold text-gold">
                  <Award className="size-4" />
                  الشهادة
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      {leaders.length > 0 && (
        <div>
          <SectionHead
            icon={Sparkles}
            title="القادة المتميزون"
            description="قادة ونواب صنعوا الأثر بجهودهم والتزامهم."
          />
          <Group
            title="قادة اللجان والفرق ونوابهم"
            people={leaders}
            showTitle
            onOpen={(p) => change(p.id)}
          />
        </div>
      )}
      {members.length > 0 && (
        <div>
          <SectionHead
            icon={Star}
            title="الأعضاء المتميزون"
            description="أعضاء قدموا جهودًا تستحق الاحتفاء."
          />
          {members.map((g) => (
            <Group
              key={g.name}
              title={g.name}
              people={g.members}
              showTitle={false}
              onOpen={(p) => change(p.id)}
            />
          ))}
        </div>
      )}
      {person && (
        <CertificateModal
          key={person.id}
          person={person}
          month={month}
          onClose={() => change(null)}
        />
      )}
    </section>
  );
}
