import * as v from "valibot";
import type { MatchSearch } from "@/lib/api/queries";
import { MATCH_STORAGE_KEY } from "@/lib/config/constants";
import { JobKind, Seniority } from "@/openapi";
import type { Profile } from "./profile";
import type { Words } from "./words";

export type Filters = Omit<MatchSearch, "titles">;

/** Skills by name, their places change with every new word list. */
const Kept = v.object({
  titles: v.array(v.string()),
  skills: v.array(v.string()),
  level: v.nullable(v.enum(Seniority)),
  filters: v.object({
    kind: v.enum(JobKind),
    country: v.string(),
    region: v.string(),
    remote: v.boolean(),
  }),
});

/** Keeps the profile in this browser, never the CV. */
export function remember(profile: Profile, filters: Filters, words: Words) {
  const kept: v.InferOutput<typeof Kept> = {
    titles: profile.titles,
    skills: profile.skills.flatMap((s) => words.skills[s]?.de ?? []),
    level: profile.level,
    filters,
  };
  localStorage.setItem(MATCH_STORAGE_KEY, JSON.stringify(kept));
}

export const forget = () => localStorage.removeItem(MATCH_STORAGE_KEY);

export function recall(
  words: Words,
): { profile: Profile; filters: Filters } | null {
  const text = localStorage.getItem(MATCH_STORAGE_KEY);
  if (!text) return null;
  const parsed = v.safeParse(v.pipe(v.string(), v.parseJson(), Kept), text);
  if (!parsed.success) {
    forget();
    return null;
  }
  const kept = parsed.output;
  const skills = kept.skills
    .map((name) => words.skills.findIndex((s) => s.de === name))
    .filter((place) => place >= 0);
  return {
    profile: { titles: kept.titles, skills, level: kept.level },
    filters: kept.filters,
  };
}
