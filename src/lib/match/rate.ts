import { Seniority, type Job } from "@/openapi";
import type { Profile } from "./profile";
import { phrases, wordsOf, type Words } from "./words";

/** How well a job fits. No percentage, two people would not agree on one either. */
export type Fit = "strong" | "good" | "stretch" | "unknown";

export type Rated = {
  job: Job;
  fit: Fit;
  /** Skills the ad names, places in `Words.skills`, the telling ones first. */
  met: number[];
  open: number[];
  /** The ad asks for another level than the profile has. */
  level: boolean;
  score: number;
};

/** An ad that names fewer known skills says too little to compare. */
const LEAST = 3;
const LEVELS = Object.values(Seniority);

export function rate(job: Job, profile: Profile, words: Words): Rated {
  const asked = new Set(
    phrases(wordsOf(`${job.title}\n${job.text ?? ""}`), (p) =>
      words.skillOf.get(p),
    ).map((hit) => hit.value),
  );
  // A word every second ad has tells little, a rare one much.
  const weight = (skill: number) =>
    Math.log(1000 / (words.skills[skill]?.share ?? 1000)) + 0.5;
  const telling = [...asked].toSorted((a, b) => weight(b) - weight(a));
  const met = telling.filter((s) => profile.skills.includes(s));
  const open = telling.filter((s) => !profile.skills.includes(s));
  const sum = (skills: number[]) =>
    skills.reduce((total, s) => total + weight(s), 0);
  const share = asked.size ? sum(met) / sum(telling) : 0;
  const apart =
    job.seniority && profile.level
      ? Math.abs(LEVELS.indexOf(job.seniority) - LEVELS.indexOf(profile.level))
      : 0;
  const level = apart > 1;
  let fit: Fit = "stretch";
  if (asked.size < LEAST) fit = "unknown";
  else if (share >= 0.6 && met.length >= 3 && !level) fit = "strong";
  else if (share >= 0.35 && met.length >= 2) fit = "good";
  return { job, fit, met, open, level, score: share - (level ? 0.3 : 0) };
}

const ORDER: Fit[] = ["strong", "good", "stretch", "unknown"];

/** The best fit first, within one the higher share, the search's own order decides the rest. */
export const ranked = (rated: Rated[]) =>
  rated.toSorted(
    (a, b) => ORDER.indexOf(a.fit) - ORDER.indexOf(b.fit) || b.score - a.score,
  );
