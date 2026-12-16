import { LOCALES, useLocale, type Locale } from ".";

/**
 * Canonical route path (the file route) to its URL per locale, like next-intl's
 * `pathnames` in UnoRouter. Every page route needs an entry.
 */
export const pathnames = {
  "/": { en: "/", de: "/" },
  "/jobs": { en: "/jobs", de: "/stellen" },
  "/jobs/:id": { en: "/jobs/:id", de: "/stellen/:id" },
  "/freelance": { en: "/freelance", de: "/projekte" },
  "/saved": { en: "/saved", de: "/gespeichert" },
  "/applications": { en: "/applications", de: "/bewerbungen" },
  "/salaries": { en: "/salaries", de: "/gehaelter" },
  "/settings": { en: "/settings", de: "/einstellungen" },
  "/signin": { en: "/signin", de: "/anmelden" },
  "/privacy": { en: "/privacy", de: "/datenschutz" },
  "/imprint": { en: "/imprint", de: "/impressum" },
  "/terms": { en: "/terms", de: "/nutzungsbedingungen" },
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

type Search = Record<string, string | number | undefined>;

export type HrefArgs<P extends Pathname> = [ParamNames<P>] extends [never]
  ? [params?: undefined, search?: Search]
  : [params: Record<ParamNames<P>, string | number>, search?: Search];

const isPathname = (path: string): path is Pathname => path in pathnames;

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

/** The localized URL of a route, with params encoded and empty search values dropped. */
export function localizedHref<P extends Pathname>(
  locale: Locale,
  path: P,
  ...args: HrefArgs<P>
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(args[1] ?? {}))
    if (value !== undefined && value !== "") search.set(key, String(value));
  return build(locale, path, args[0] ?? {}, search.size ? `?${search}` : "");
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
  return match ? build(to, match.path, match.params, search) : `/${to}`;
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
