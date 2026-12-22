import type { Locale } from "@/i18n";

/** The title an English visitor reads first, the machine translation of a German ad, and the original beside it. */
export function titles(
  job: { title: string; title_en?: string | null },
  locale: Locale,
): { shown: string; original?: string } {
  return locale === "en" && job.title_en && job.title_en !== job.title
    ? { shown: job.title_en, original: job.title }
    : { shown: job.title };
}
