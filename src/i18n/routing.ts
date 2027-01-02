import { useLocation } from "@solidjs/router";
import {
  APPLICATION_GROUPS,
  FIELD_FILTERS,
  MARKET_CODES,
  POSTED_FILTERS,
  REGION_CODES,
  SAVED_TAB_VALUES,
  SETTINGS_TAB_VALUES,
} from "@/lib/config/constants";
import { cityBySlug } from "@/lib/config/cities";
import { helpPage } from "@/lib/config/help";
import { occupationBySlug, payCountryBySlug } from "@/lib/config/occupations";
import { listOf, searchReader, type SearchReader } from "@/lib/utils/search";
import {
  ContractKind,
  JobKind,
  Seniority,
  WorkingTime,
  Workplace,
} from "@/openapi";
import { LOCALES, useLocale, type Locale } from ".";

/**
 * Canonical route path (the file route) to its URL per locale, like next-intl's
 * `pathnames` in UnoRouter. Every page route needs an entry.
 */
const pathnames = {
  "/": { en: "/", de: "/" },
  "/jobs": { en: "/jobs", de: "/stellen" },
  "/jobs/:id": { en: "/jobs/:id", de: "/stellen/:id" },
  "/jobs/:occupation/:city": {
    en: "/jobs/:occupation/:city",
    de: "/stellen/:occupation/:city",
  },
  "/freelance": { en: "/freelance", de: "/projekte" },
  "/freelance/:id": { en: "/freelance/:id", de: "/projekte/:id" },
  "/saved": { en: "/saved", de: "/gespeichert" },
  "/applications": { en: "/applications", de: "/bewerbungen" },
  "/match": { en: "/match", de: "/passende-jobs" },
  "/salaries": { en: "/salaries", de: "/gehaelter" },
  "/salaries/:occupation/:country": {
    en: "/salaries/:occupation/:country",
    de: "/gehaelter/:occupation/:country",
  },
  "/settings": { en: "/settings", de: "/einstellungen" },
  "/admin": { en: "/admin", de: "/admin" },
  "/admin/jobs": { en: "/admin/jobs", de: "/admin/jobs" },
  "/admin/sources": { en: "/admin/sources", de: "/admin/quellen" },
  "/admin/coverage": { en: "/admin/coverage", de: "/admin/abdeckung" },
  "/admin/server": { en: "/admin/server", de: "/admin/server" },
  "/admin/users": { en: "/admin/users", de: "/admin/nutzer" },
  "/admin/activity": { en: "/admin/activity", de: "/admin/aktivitaet" },
  "/signin": { en: "/signin", de: "/anmelden" },
  "/privacy": { en: "/privacy", de: "/datenschutz" },
  "/imprint": { en: "/imprint", de: "/impressum" },
  "/contact": { en: "/contact", de: "/kontakt" },
  "/terms": { en: "/terms", de: "/nutzungsbedingungen" },
  "/cancel": { en: "/cancel", de: "/kuendigen" },
  "/withdraw": { en: "/withdraw", de: "/widerrufen" },
  "/agent": { en: "/agent", de: "/agent" },
  "/get-agent": { en: "/get-agent", de: "/agent-installieren" },
  "/docs": { en: "/docs", de: "/hilfe" },
  "/docs/:id": { en: "/docs/:id", de: "/hilfe/:id" },
  "/pricing": { en: "/pricing", de: "/preise" },
  "/security": { en: "/security", de: "/sicherheit" },
  "/about": { en: "/about", de: "/ueber-uns" },
  "/employers": { en: "/employers", de: "/arbeitgeber" },
  "/jobs-with-salary": { en: "/jobs-with-salary", de: "/jobs-mit-gehalt" },
  "/freelance-projects": {
    en: "/freelance-projects",
    de: "/freelance-projekte",
  },
  "/cv-job-match": { en: "/cv-job-match", de: "/lebenslauf-abgleich" },
  "/application-tracker": {
    en: "/application-tracker",
    de: "/bewerbungstracker",
  },
  "/apply-with-ai": { en: "/apply-with-ai", de: "/bewerben-mit-ki" },
} as const satisfies Record<string, Record<Locale, string>>;

export type Pathname = keyof typeof pathnames;

type ParamNames<P extends string> = P extends `${string}:${infer N}/${infer R}`
  ? N | ParamNames<`/${R}`>
  : P extends `${string}:${infer N}`
    ? N
    : never;

/** Routes without params, the ones a plain link list can point at. */
export type StaticPathname = {
  [P in Pathname]: [ParamNames<P>] extends [never] ? P : never;
}[Pathname];

const LIST_SEARCH = (r: SearchReader) => ({
  q: r.str("q"),
  // Country, region, contract, level and field take several values, any of them matches.
  country: r.list("country", MARKET_CODES),
  // A region counts only with its country picked, no chip would show it otherwise.
  region: r.list(
    "region",
    listOf(r.list("country", MARKET_CODES)).flatMap(
      (c) => REGION_CODES[c] ?? [],
    ),
  ),
  contract: r.list("contract", Object.values(ContractKind)),
  time: r.oneOf("time", Object.values(WorkingTime), ""),
  level: r.list("level", Object.values(Seniority)),
  workplace: r.oneOf("workplace", Object.values(Workplace), ""),
  posted: r.oneOf("posted", POSTED_FILTERS, ""),
  pay: r.int("pay", 0),
  // Every field unless the visitor picks the IT group or fields.
  field: r.list("field", FIELD_FILTERS),
  page: r.int("page", 1),
});

/**
 * The search params each page reads, typed like nuqs parsers: `href` only takes these keys and
 * value types, and `useRouteSearch` and route preloads read them parsed with their fallbacks.
 */
export const searches = {
  "/": (r) => ({ kind: r.oneOf("kind", Object.values(JobKind), JobKind.job) }),
  "/jobs": LIST_SEARCH,
  "/freelance": LIST_SEARCH,
  "/salaries": (r) => ({
    kind: r.oneOf("kind", Object.values(JobKind), JobKind.job),
    q: r.str("q"),
    country: r.str("country"),
    // Any ISO code, the API validates it. Empty means the country's own currency.
    currency: r.str("currency"),
  }),
  "/applications": (r) => ({
    q: r.str("q"),
    group: r.oneOf("group", APPLICATION_GROUPS, ""),
    /** The application whose details are open. */
    id: r.str("id"),
  }),
  "/saved": (r) => ({ tab: r.oneOf("tab", SAVED_TAB_VALUES, "all") }),
  "/settings": (r) => ({
    tab: r.oneOf("tab", SETTINGS_TAB_VALUES, "appearance"),
    /** An invitation to the paid plan. */
    code: r.str("code"),
  }),
  "/signin": (r) => ({
    return_to: r.str("return_to"),
    error: r.oneOf("error", ["1"], ""),
  }),
  // The agent's OAuth request: PKCE challenge, its loopback address, its state and its machine name.
  "/agent": (r) => ({
    code_challenge: r.str("code_challenge"),
    redirect_uri: r.str("redirect_uri"),
    state: r.str("state"),
    name: r.str("name"),
  }),
} satisfies Partial<
  Record<Pathname, (r: SearchReader) => Record<string, string | number>>
>;

type Searchable = keyof typeof searches;
export type RouteSearch<P extends Searchable> = ReturnType<
  (typeof searches)[P]
>;
type Search<P extends Pathname> = P extends Searchable
  ? { [K in keyof RouteSearch<P>]?: RouteSearch<P>[K] | undefined }
  : never;

type HrefArgs<P extends Pathname> = [ParamNames<P>] extends [never]
  ? [params?: undefined, search?: Search<P>]
  : [params: Record<ParamNames<P>, string | number>, search?: Search<P>];

/** A page's search params parsed from a URL search string: `readSearch(searches["/jobs"], location.search)`. */
export const readSearch = <T>(read: (r: SearchReader) => T, search: string) =>
  read(searchReader(search));

/** A page's search params parsed from the current URL, as an accessor. */
export function useRouteSearch<T>(read: (r: SearchReader) => T) {
  const location = useLocation();
  return () => readSearch(read, location.search);
}

const isPathname = (path: string): path is Pathname => path in pathnames;

const isStatic = (path: string): path is StaticPathname =>
  isPathname(path) && !path.includes(":");

/** The page a canonical path names, for links in our own texts. */
export const staticPathname = (path: string) =>
  isStatic(path) ? path : undefined;

function build(
  locale: Locale,
  path: Pathname,
  params: Record<string, string | number>,
  query: string,
): string {
  const pathname = pathnames[path][locale].replace(
    /:(\w+)/g,
    (_, name: string) => encodeURIComponent(String(params[name])),
  );
  return `/${locale}${pathname === "/" ? "" : pathname}${query}`;
}

/** The localized URL of a route, with params encoded and unset search values ("", 0) dropped. */
export function localizedHref<P extends Pathname>(
  locale: Locale,
  path: P,
  ...args: HrefArgs<P>
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(args[1] ?? {}))
    if (value !== undefined && value !== "" && value !== 0)
      search.set(key, String(value));
  // Commas are valid in a query, a list filter reads country=DE,AT.
  const query = search.toString().replaceAll("%2C", ",");
  return build(locale, path, args[0] ?? {}, query ? `?${query}` : "");
}

function matchPattern(pattern: string, path: string) {
  const want = pattern.split("/");
  const got = path.split("/");
  if (want.length !== got.length) return null;
  const params: Record<string, string> = {};
  for (const [i, segment] of want.entries()) {
    if (segment.startsWith(":"))
      params[segment.slice(1)] = decodeURIComponent(got[i] ?? "");
    else if (segment !== got[i]) return null;
  }
  return params;
}

/** Which page a localized URL shows, with its params. */
export function matchRoute(
  pathname: string,
  locale: Locale,
): { path: Pathname; params: Record<string, string> } | null {
  if (pathname.split("/")[1] !== locale) return null;
  const rest = pathname.slice(locale.length + 1) || "/";
  for (const path of Object.keys(pathnames).filter(isPathname)) {
    const params = matchPattern(pathnames[path][locale], rest);
    if (params) return { path, params };
  }
  return null;
}

/** The same page in another locale, search kept. Unknown pages fall back to the home page. */
export function switchLocaleHref(
  pathname: string,
  search: string,
  from: Locale,
  to: Locale,
): string {
  const match = matchRoute(pathname, from);
  if (!match) return `/${to}`;
  // A help page's address is a word of its language.
  if (match.path === "/docs/:id") {
    const page = helpPage(match.params.id ?? "", from);
    return page
      ? build(to, "/docs/:id", { id: page.slug[to] }, search)
      : build(to, "/docs", {}, search);
  }
  if (match.path === "/jobs/:occupation/:city") {
    const occupation = occupationBySlug(match.params.occupation ?? "", from);
    const city = cityBySlug(match.params.city ?? "", from);
    return occupation && city
      ? build(
          to,
          match.path,
          { occupation: occupation.slug[to], city: city.slug[to] },
          search,
        )
      : build(to, "/jobs", {}, search);
  }
  if (match.path === "/salaries/:occupation/:country") {
    const occupation = occupationBySlug(match.params.occupation ?? "", from);
    const country = payCountryBySlug(match.params.country ?? "", from);
    return occupation && country
      ? build(
          to,
          match.path,
          { occupation: occupation.slug[to], country: country.slug[to] },
          search,
        )
      : build(to, "/salaries", {}, search);
  }
  return build(to, match.path, match.params, search);
}

/** Every localized pattern of a file route, for the router to match. */
export function localizedPatterns(file: string): string | string[] {
  // An index file inside a folder routes as "/jobs/", the pathnames key is "/jobs".
  const path = file.length > 1 ? file.replace(/\/$/, "") : file;
  if (!isPathname(path)) return file;
  return LOCALES.map((locale) => {
    const pattern = pathnames[path][locale];
    return `/${locale}${pattern === "/" ? "" : pattern}`;
  });
}

/** `href("/jobs/:id", { id })` for the current locale, typed against `pathnames`. */
export function useHref() {
  const locale = useLocale();
  return <P extends Pathname>(path: P, ...args: HrefArgs<P>) =>
    localizedHref(locale(), path, ...args);
}
