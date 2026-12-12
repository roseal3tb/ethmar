export type FeaturedGroup = "leader" | "deputy" | "committee" | "member";

export type FeaturedPerson = {
  id: string;
  name: string;
  title: string;
  group: FeaturedGroup;
  committee?: string;
  photo?: string;
};

export type FeaturedMonth = {
  monthName: string;
  year: string;
  departments: { name: string }[];
  people: FeaturedPerson[];
};

// November 2026 honorees; leadership titles follow the initiative structure.
// IDs must be unique and stable.
export const featuredMonth: FeaturedMonth | null = {
  monthName: "نوفمبر",
  year: "2026",
  departments: [
    { name: "اللجنة الإعلامية" },
    { name: "لجنة العلاقات العامة" },
    { name: "لجنة الموارد البشرية" },
  ],
  people: [
    {
      id: "leader-01",
      name: "شادن الغنام",
      title: "قائدة فريق المحتوى والتسويق",
      group: "leader",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "leader-02",
      name: "غلا العتيبي",
      title: "قائدة لجنة الموارد البشرية",
      group: "leader",
      committee: "لجنة الموارد البشرية",
    },
    {
      id: "leader-03",
      name: "روز العتيبي",
      title: "نائبة قائدة اللجنة التقنية",
      group: "deputy",
      committee: "اللجنة التقنية",
    },
    {
      id: "leader-04",
      name: "روان الحربي",
      title: "قائدة فريق التصميم",
      group: "leader",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "leader-05",
      name: "غيداء أبو حيد",
      title: "قائدة فريق التصوير والمونتاج",
      group: "leader",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "leader-06",
      name: "بتيل الرويلي",
      title: "نائبة قائدة فريق التصميم",
      group: "deputy",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "leader-07",
      name: "عبدالعزيز الدعفس",
      title: "قائد فريق المساندة والإمداد",
      group: "leader",
      committee: "لجنة العلاقات العامة",
    },
    {
      id: "media-01",
      name: "نوره الشبنان",
      title: "اللجنة الإعلامية",
      group: "member",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "media-02",
      name: "ريماس بن سعيدان",
      title: "اللجنة الإعلامية",
      group: "member",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "media-03",
      name: "دانية الدعيلج",
      title: "اللجنة الإعلامية",
      group: "member",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "media-04",
      name: "ليان العبدالكريم",
      title: "اللجنة الإعلامية",
      group: "member",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "media-05",
      name: "هيفاء القعيد",
      title: "اللجنة الإعلامية",
      group: "member",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "media-06",
      name: "خالد ابو طالب",
      title: "اللجنة الإعلامية",
      group: "member",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "media-07",
      name: "نوره الفريان",
      title: "اللجنة الإعلامية",
      group: "member",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "media-08",
      name: "لمى الأحمري",
      title: "اللجنة الإعلامية",
      group: "member",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "media-09",
      name: "ساره الخثلان",
      title: "اللجنة الإعلامية",
      group: "member",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "media-10",
      name: "لينا الفاضل",
      title: "اللجنة الإعلامية",
      group: "member",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "media-11",
      name: "دانيا المسلم",
      title: "اللجنة الإعلامية",
      group: "member",
      committee: "اللجنة الإعلامية",
    },
    {
      id: "hr-01",
      name: "ياسمين النفيعي",
      title: "لجنة الموارد البشرية",
      group: "member",
      committee: "لجنة الموارد البشرية",
    },
    {
      id: "hr-02",
      name: "لجين العصيمي",
      title: "لجنة الموارد البشرية",
      group: "member",
      committee: "لجنة الموارد البشرية",
    },
    {
      id: "hr-03",
      name: "عبدالرحمن المانع",
      title: "لجنة الموارد البشرية",
      group: "member",
      committee: "لجنة الموارد البشرية",
    },
    {
      id: "hr-04",
      name: "لنا القزلان",
      title: "لجنة الموارد البشرية",
      group: "member",
      committee: "لجنة الموارد البشرية",
    },
    {
      id: "pr-01",
      name: "ثابت الربيعي",
      title: "لجنة العلاقات العامة",
      group: "member",
      committee: "لجنة العلاقات العامة",
    },
    {
      id: "pr-02",
      name: "ساره الرشيد",
      title: "لجنة العلاقات العامة",
      group: "member",
      committee: "لجنة العلاقات العامة",
    },
    {
      id: "pr-03",
      name: "فهده السويد",
      title: "لجنة العلاقات العامة",
      group: "member",
      committee: "لجنة العلاقات العامة",
    },
    {
      id: "pr-04",
      name: "فيصل العبيد",
      title: "لجنة العلاقات العامة",
      group: "member",
      committee: "لجنة العلاقات العامة",
    },
    {
      id: "pr-05",
      name: "يزيد الرويتع",
      title: "لجنة العلاقات العامة",
      group: "member",
      committee: "لجنة العلاقات العامة",
    },
    {
      id: "pr-06",
      name: "ليان المسعري",
      title: "لجنة العلاقات العامة",
      group: "member",
      committee: "لجنة العلاقات العامة",
    },
    {
      id: "pr-07",
      name: "عبدالله الغنام",
      title: "لجنة العلاقات العامة",
      group: "member",
      committee: "لجنة العلاقات العامة",
    },
    {
      id: "pr-08",
      name: "عبدالرحمن البطي",
      title: "لجنة العلاقات العامة",
      group: "member",
      committee: "لجنة العلاقات العامة",
    },
    {
      id: "quality-01",
      name: "غاده السالم",
      title: "لجنة الجودة والتطوير",
      group: "member",
      committee: "لجنة الجودة والتطوير",
    },
    {
      id: "quality-02",
      name: "آسيا النافع",
      title: "لجنة الجودة والتطوير",
      group: "member",
      committee: "لجنة الجودة والتطوير",
    },
    {
      id: "quality-03",
      name: "كادي المقبل",
      title: "لجنة الجودة والتطوير",
      group: "member",
      committee: "لجنة الجودة والتطوير",
    },
    {
      id: "quality-04",
      name: "شيهانه الربدي",
      title: "لجنة الجودة والتطوير",
      group: "member",
      committee: "لجنة الجودة والتطوير",
    },
    {
      id: "quality-05",
      name: "خالد الحمود",
      title: "لجنة الجودة والتطوير",
      group: "member",
      committee: "لجنة الجودة والتطوير",
    },
  ],
};

export function featuredPeriod(month: FeaturedMonth | null) {
  return month?.monthName.trim()
    ? [month.monthName.trim(), month.year.trim()].filter(Boolean).join(" ")
    : "";
}

export function groupMembers(people: FeaturedPerson[]) {
  const groups = new Map<string, FeaturedPerson[]>();
  for (const person of people) {
    if (person.group !== "member") continue;
    const key = person.committee?.trim() || "أعضاء المبادرة";
    const group = groups.get(key) ?? [];
    group.push(person);
    groups.set(key, group);
  }
  return Array.from(groups, ([name, members]) => ({ name, members }));
}
