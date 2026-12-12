/** Two-letter monogram for a name, skipping the definite article: «رائد المطيري» → «رم». */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.replace(/^ال/, "")[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]!.replace(/^ال/, "")[0] ?? "") : "";
  return first + last;
}

/**
 * A count with its noun in correct Arabic agreement:
 * 1 → «عضو واحد», 2 → «عضوان», 3–10 → «5 أعضاء», 11–99 → «12 عضوًا», 100, 200… → «100 عضو».
 */
export function countNoun(
  n: number,
  forms: { one: string; two: string; plural: string; accusative: string; single: string },
): string {
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  const tail = n % 100;
  if (tail >= 3 && tail <= 10) return `${n} ${forms.plural}`;
  if (tail >= 11 && tail <= 99) return `${n} ${forms.accusative}`;
  return `${n} ${forms.single}`;
}

export const members = (n: number) =>
  countNoun(n, {
    one: "عضو واحد",
    two: "عضوان",
    plural: "أعضاء",
    accusative: "عضوًا",
    single: "عضو",
  });

export const teams = (n: number) =>
  countNoun(n, {
    one: "فريق واحد",
    two: "فريقان",
    plural: "فرق",
    accusative: "فريقًا",
    single: "فريق",
  });
