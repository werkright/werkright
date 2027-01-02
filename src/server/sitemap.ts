import { env } from "virtual:solid-env/client";
import { LOCALES } from "@/i18n";
import { localizedHref, type StaticPathname } from "@/i18n/routing";
import { FEATURE_LIST } from "@/lib/config/features";
import { cityById } from "@/lib/config/cities";
import { HELP_PAGES } from "@/lib/config/help";
import { PAY_COUNTRIES, occupationById } from "@/lib/config/occupations";
import { jobParam } from "@/lib/utils/slug";
import { listOccupationCities, listOccupations } from "@/openapi";

const detailPath = (job: { freelance: boolean }) =>
  job.freelance ? ("/freelance/:id" as const) : ("/jobs/:id" as const);

/** The pages worth indexing besides the jobs, in every language. */
const PAGES: StaticPathname[] = [
  "/",
  "/jobs",
  "/freelance",
  "/salaries",
  "/get-agent",
  "/docs",
  "/pricing",
  "/security",
  "/about",
  "/employers",
  ...FEATURE_LIST.map((page) => page.path),
  "/privacy",
  "/terms",
];

const xml = (body: string) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}`, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });

/** 20,000 titles take the API 8 to 14 seconds while the database is busy, a crawler waits for them. */
export const slowRead = () => ({ signal: AbortSignal.timeout(60_000) });

/** One address per language, each naming the others as its alternates. */
function entries(hrefs: Record<(typeof LOCALES)[number], string>) {
  const links = LOCALES.map(
    (l) =>
      `<xhtml:link rel="alternate" hreflang="${l}" href="${env.VITE_SITE_URL}${hrefs[l]}"/>`,
  ).join("");
  return LOCALES.map(
    (l) => `<url><loc>${env.VITE_SITE_URL}${hrefs[l]}</loc>${links}</url>`,
  ).join("\n");
}

const urlset = (body: string) =>
  xml(
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>`,
  );

/** The sitemap index, the static pages' file, the pay pages', the cities' and one file per page of jobs. */
export function sitemapIndex(pages: number) {
  const files = [
    "pages",
    "salaries",
    "cities",
    ...Array.from({ length: pages }, (_, i) => `jobs-${i}`),
  ];
  return xml(
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${files
      .map(
        (f) =>
          `<sitemap><loc>${env.VITE_SITE_URL}/sitemaps/${f}.xml</loc></sitemap>`,
      )
      .join("\n")}\n</sitemapindex>`,
  );
}

export function pagesSitemap() {
  return urlset(
    PAGES.map((path) =>
      entries({
        de: localizedHref("de", path),
        en: localizedHref("en", path),
      }),
    )
      .concat(
        HELP_PAGES.map((page) =>
          entries({
            de: localizedHref("de", "/docs/:id", { id: page.slug.de }),
            en: localizedHref("en", "/docs/:id", { id: page.slug.en }),
          }),
        ),
      )
      .join("\n"),
  );
}

/** The pay page of every occupation with enough ads, in every country. */
export async function salariesSitemap() {
  const countries = await Promise.all(
    PAY_COUNTRIES.map(async (country) => ({
      country,
      rows: (await listOccupations({ country: country.code }, slowRead()))
        .occupations,
    })),
  );
  return urlset(
    countries
      .flatMap(({ country, rows }) =>
        rows.flatMap((row) => {
          const occupation = occupationById(row.id);
          if (!occupation) return [];
          const at = (locale: (typeof LOCALES)[number]) =>
            localizedHref(locale, "/salaries/:occupation/:country", {
              occupation: occupation.slug[locale],
              country: country.slug[locale],
            });
          return [entries({ de: at("de"), en: at("en") })];
        }),
      )
      .join("\n"),
  );
}

/** The jobs of every occupation in every city with enough of them. */
export async function citiesSitemap() {
  const rows = await listOccupationCities(slowRead());
  return urlset(
    rows
      .flatMap((row) => {
        const occupation = occupationById(row.occupation);
        const city = cityById(row.city);
        if (!occupation || !city) return [];
        const at = (locale: (typeof LOCALES)[number]) =>
          localizedHref(locale, "/jobs/:occupation/:city", {
            occupation: occupation.slug[locale],
            city: city.slug[locale],
          });
        return [entries({ de: at("de"), en: at("en") })];
      })
      .join("\n"),
  );
}

export function jobsSitemap(
  jobs: readonly { id: number; title: string; freelance: boolean }[],
) {
  return urlset(
    jobs
      .map((job) =>
        entries({
          de: localizedHref("de", detailPath(job), { id: jobParam(job) }),
          en: localizedHref("en", detailPath(job), { id: jobParam(job) }),
        }),
      )
      .join("\n"),
  );
}
