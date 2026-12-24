/**
 * The words a CV and an ad are compared by. `lexicon.json` holds our own list of tools, licences and certificates, the
 * knowledge areas and occupations of ESCO (European Commission, CC BY 4.0) that real ads name, and the job titles of
 * real ads, with how often ads use each.
 */

/** Name in German and English, every spelling as `keysOf` writes it, and how many of 1,000 ads name it. */
type SkillRow = [de: string, en: string, spellings: string[], share: number];
type Lexicon = { skills: SkillRow[]; titles: string[] };

export type Skill = { de: string; en: string; share: number };

export type Words = {
  skills: Skill[];
  /** A spelling to the skill's place in `skills`. */
  skillOf: Map<string, number>;
  titles: Set<string>;
};

/** Words with the signs that belong to them, `C++`, `CI/CD`, `Node.js`. */
const WORD =
  /[\p{L}\p{N}]+(?:[+#./&'-]+[\p{L}\p{N}]+)*[+#]*|\.net(?![\p{L}\p{N}])/giu;
const LONGEST = 5;
/** Skills that are everyday words when written another way, `MAG` the welding and "mag" the verb. */
const EXACT = new Set(
  "MAG MIG TIG WIG SAFe SEND SEN Word Excel Outlook Sage Spring Spark Rust Swift Go Unity Inventor Illustrator Helm Creo CE CAN CAM REST BIM AVA Scala Ruby Puppet Flask Airflow Kasse Service".split(
    " ",
  ),
);
const everyday = new Set([...EXACT].map((name) => name.toLowerCase()));

/** `key` is empty for an everyday word that only looks like a skill. */
export type Word = { key: string; from: number; to: number };

export const wordsOf = (text: string): Word[] =>
  [...text.matchAll(WORD)].map((m) => ({
    key:
      everyday.has(m[0].toLowerCase()) && !EXACT.has(m[0])
        ? ""
        : m[0].toLowerCase(),
    from: m.index,
    to: m.index + m[0].length,
  }));

export async function loadWords(): Promise<Words> {
  const file = await import("./lexicon.json?url");
  const lexicon: Lexicon = await (await fetch(file.default)).json();
  const skillOf = new Map<string, number>();
  lexicon.skills.forEach(([, , spellings], i) => {
    for (const spelling of spellings) skillOf.set(spelling, i);
  });
  return {
    skills: lexicon.skills.map(([de, en, , share]) => ({ de, en, share })),
    skillOf,
    titles: new Set(lexicon.titles),
  };
}

/** Every place where one of the known phrases stands, the longest one first. */
export function phrases<T>(
  words: Word[],
  known: (phrase: string) => T | undefined,
): { value: T; from: number; to: number }[] {
  const found = [];
  for (let i = 0; i < words.length;) {
    let step = 1;
    for (let n = Math.min(LONGEST, words.length - i); n > 0; n--) {
      const part = words.slice(i, i + n);
      const value = known(part.map((w) => w.key).join(" "));
      if (value === undefined) continue;
      found.push({ value, from: part[0]!.from, to: part.at(-1)!.to });
      step = n;
      break;
    }
    i += step;
  }
  return found;
}
