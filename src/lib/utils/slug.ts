/** Gender notes in German titles, "(m/w/d)", "m/w/d", "(all genders)", they say nothing about the job. */
const GENDER =
  /\((?:[mwdfx](?:\s*[/|,]\s*[mwdfx]){1,3}|all genders|gn)\)|\b[mwdfx](?:\s*\/\s*[mwdfx]){2,3}\b/gi;
const UMLAUTS: Record<string, string> = { ä: "ae", ö: "oe", ü: "ue", ß: "ss" };
/** The slug stops at the last whole word before this many characters. */
const MAX = 60;

/** A title as words of a URL: lowercase ASCII joined by hyphens, "Softwareentwickler (m/w/d) Köln" becomes "softwareentwickler-koeln". */
export function slug(title: string): string {
  const words = title
    .replace(GENDER, " ")
    .toLowerCase()
    .replace(/[äöüß]/g, (c) => UMLAUTS[c] ?? c)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (words.length <= MAX) return words;
  const cut = words.slice(0, MAX + 1);
  return cut.slice(0, Math.max(cut.lastIndexOf("-"), 1)).replace(/-+$/, "");
}

/** A job page's path segment, its id then its title, the id alone when the title has no letters to keep. */
export function jobParam(job: { id: number; title: string }): string {
  const words = slug(job.title);
  return words ? `${job.id}-${words}` : String(job.id);
}

/** The id at the start of a job page's path segment, whatever title follows it. */
export function jobIdOf(param: string): number | undefined {
  const digits = /^\d+/.exec(param)?.[0];
  const id = Number(digits);
  return digits && Number.isSafeInteger(id) ? id : undefined;
}

/** The detail route of a job: freelance projects have their own, under the freelance list. */
export const jobPath = (job: { contract?: string | null }) =>
  job.contract === "freelance"
    ? ("/freelance/:id" as const)
    : ("/jobs/:id" as const);
