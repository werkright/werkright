import { Seniority } from "@/openapi";
import { phrases, wordsOf, type Words } from "./words";

/** What the comparison works with. The person sees and corrects it, and only titles and filters ever leave the browser. */
export type Profile = {
  titles: string[];
  /** Places in `Words.skills`. */
  skills: number[];
  level: Seniority | null;
};

const MOST_TITLES = 4;
/** People write the job they have now on top, their training at the end. */
const LEVELS: [RegExp, Seniority][] = [
  [/\b(?:head of|bereichsleit\w*|abteilungsleit\w*|director)\b/i, "head"],
  [/\b(?:teamleit\w*|team lead|lead|filialleit\w*|küchenleit\w*)\b/i, "lead"],
  [/\bsenior\b/i, "senior"],
  [
    /\b(?:junior|trainee|berufseinsteiger\w*|werkstudent\w*|apprentice)\b/i,
    "junior",
  ],
];

/** "No experience with Databricks yet" names a skill the person does not have. */
const LACKS =
  /\b(?:kein\w*|ohne|nicht|nie|noch nie|never|no|not|without|abgelaufen\w*|expired)\b/i;

const tidy = (title: string) => title.replace(/\s+/g, " ").trim();

/** Only words of the lists are picked up, so no name, address or mail can end up in a profile. */
export function readProfile(text: string, words: Words): Profile {
  const cv = wordsOf(text);
  const titles = new Map<string, { shown: string; count: number }>();
  for (const hit of phrases(cv, (p) => (words.titles.has(p) ? p : undefined))) {
    const seen = titles.get(hit.value);
    if (seen) seen.count += 1;
    else
      titles.set(hit.value, {
        shown: tidy(text.slice(hit.from, hit.to)),
        count: 1,
      });
  }
  const line = (at: number) => text.slice(text.lastIndexOf("\n", at) + 1, at);
  const skills = new Set(
    phrases(cv, (p) => words.skillOf.get(p))
      .filter((hit) => !LACKS.test(line(hit.from)))
      .map((hit) => hit.value),
  );
  const top = [...titles.values()].slice(0, MOST_TITLES).map((t) => t.shown);
  const first = text.slice(0, Math.ceil(text.length / 2));
  return {
    titles: top,
    skills: [...skills],
    level: LEVELS.find(([find]) => find.test(first))?.[1] ?? null,
  };
}
