import * as i18n from "@solid-primitives/i18n";
import { NoHydration, renderToString } from "@solidjs/web";
import * as v from "valibot";
import { env } from "virtual:solid-env/client";
import { SavedSearchTemplate } from "@/components/email/saved-search-template";
import { LOCALES } from "@/i18n";
import de from "@/i18n/de.json";
import en from "@/i18n/en.json";
import { localizedHref, readSearch, searches } from "@/i18n/routing";
import type { RenderedMail, SavedSearchMail } from "@/openapi";

const translators = {
  en: i18n.translator(() => i18n.flatten(en), i18n.resolveTemplate),
  de: i18n.translator(() => i18n.flatten(de), i18n.resolveTemplate),
};

const Input = v.object({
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
          company: v.nullish(v.string()),
        }),
      ),
    }),
  ),
}) satisfies v.GenericSchema<SavedSearchMail>;

/** The API's saved search mail, written with the site's wording and links. Only for calls from inside the stack:
 * every request through Traefik carries X-Forwarded-For. */
export async function POST(event: { request: Request }) {
  const request = event.request;
  if (request.headers.has("x-forwarded-for"))
    return new Response(null, { status: 404 });
  const parsed = v.safeParse(Input, await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const mail = parsed.output;
  const t = translators[mail.locale];
  const plural = new Intl.PluralRules(mail.locale);
  const form = (n: number) => (plural.select(n) === "one" ? "ONE" : "OTHER");
  const url = (href: string) => `${env.VITE_SITE_URL}${href}`;
  const sections = mail.searches.map((s) => ({
    ...s,
    heading: t(`MAIL.SEARCH_${form(s.total)}`, {
      label: s.label,
      n: `${s.total.toLocaleString(mail.locale)}${s.capped ? "+" : ""}`,
    }),
    listUrl: url(
      localizedHref(mail.locale, s.path, undefined, {
        ...readSearch(searches[s.path], `?${s.query}`),
        page: undefined,
      }),
    ),
    listLabel: t("MAIL.ALL"),
    jobs: s.jobs.map((j) => ({
      ...j,
      url: url(localizedHref(mail.locale, "/jobs/:id", { id: String(j.id) })),
    })),
  }));
  const total = mail.searches.reduce((sum, s) => sum + s.total, 0);
  return Response.json({
    subject: t(`MAIL.SUBJECT_${form(total)}`, {
      app: env.VITE_APP_NAME,
      n: total.toLocaleString(mail.locale),
    }),
    // A mail is never hydrated, so no hydration keys or markers.
    html: renderToString(() => (
      <NoHydration>
        <SavedSearchTemplate
          app={env.VITE_APP_NAME}
          sections={sections}
          footer={t("MAIL.FOOTER", {
            link: url(localizedHref(mail.locale, "/saved")),
          })}
        />
      </NoHydration>
    )),
  } satisfies RenderedMail);
}
