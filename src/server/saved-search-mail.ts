import * as i18n from "@solid-primitives/i18n";
import * as v from "valibot";
import { env } from "virtual:solid-env/client";
import en from "@/i18n/en.json";
import de from "@/i18n/de.json";
import { LOCALES } from "@/i18n";
import { localizedHref, readSearch, searches } from "@/i18n/routing";

const translators = {
  en: i18n.translator(() => i18n.flatten(en), i18n.resolveTemplate),
  de: i18n.translator(() => i18n.flatten(de), i18n.resolveTemplate),
};

/** What the API found for one user: per saved search its newest jobs since the last mail or visit. */
export const MailInput = v.object({
  locale: v.picklist(LOCALES),
  searches: v.array(
    v.object({
      label: v.string(),
      path: v.picklist(["/jobs", "/freelance"]),
      query: v.string(),
      total: v.number(),
      capped: v.boolean(),
      jobs: v.array(
        v.object({
          id: v.number(),
          title: v.string(),
          company: v.nullable(v.string()),
        }),
      ),
    }),
  ),
});

/** The saved search mail in the user's language, with the site's own links. */
export function savedSearchMail(input: v.InferOutput<typeof MailInput>) {
  const t = translators[input.locale];
  const plural = new Intl.PluralRules(input.locale);
  const form = (n: number) => (plural.select(n) === "one" ? "ONE" : "OTHER");
  const link = (href: string) => `${env.VITE_SITE_URL}${href}`;
  const parts = input.searches.map((s) => {
    const n = `${s.total.toLocaleString(input.locale)}${s.capped ? "+" : ""}`;
    const jobs = s.jobs.map(
      (j) =>
        `  ${j.title}${j.company ? ` (${j.company})` : ""}\n  ${link(localizedHref(input.locale, "/jobs/:id", { id: String(j.id) }))}\n`,
    );
    const search = {
      ...readSearch(searches[s.path], `?${s.query}`),
      page: undefined,
    };
    const list = link(localizedHref(input.locale, s.path, undefined, search));
    return `${t(`MAIL.SEARCH_${form(s.total)}`, { label: s.label, n })}\n${jobs.join("")}  ${list}\n`;
  });
  const total = input.searches.reduce((sum, s) => sum + s.total, 0);
  return {
    subject: t(`MAIL.SUBJECT_${form(total)}`, {
      app: env.VITE_APP_NAME,
      n: total.toLocaleString(input.locale),
    }),
    body: `${parts.join("\n")}\n${t("MAIL.FOOTER", { link: link(localizedHref(input.locale, "/saved")) })}\n`,
  };
}
