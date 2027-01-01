import type { StartMiddleware } from "@solidjs/vite-plugin";
import { env } from "virtual:solid-env/server";
import { LOCALES, pickLocale } from "./i18n";
import { LANGUAGE_COOKIE, PAGE_SIZE } from "./lib/config/constants";
import { admitReads } from "./server/visitors";
import { localizedHref } from "./i18n/routing";
import { createAPIHandler } from "filesystem-routing/api";
import routes from "virtual:file-routes";

// The language the visitor chose here before, else the browser's.
const visitorLocale = (headers: Headers) => {
  const chosen = new RegExp(`(?:^|;\\s*)${LANGUAGE_COOKIE}=(\\w+)`).exec(
    headers.get("cookie") ?? "",
  )?.[1];
  return (
    LOCALES.find((locale) => locale === chosen) ??
    pickLocale(headers.get("accept-language"))
  );
};

// Relative, so the scheme and host the visitor used survive the proxy in front of us.
const redirect = (status: number, location: string) =>
  new Response(null, { status, headers: { location } });

// Every page lives under /de or /en, an address without one goes to the visitor's language.
const localeRedirect: StartMiddleware = (event, next) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  if (/^\/(?:de|en)(?:\/|$)/i.test(url.pathname)) {
    // The router also matches /EN/jobs and /de/stellen/, the page and its menu only the one address.
    const clean = url.pathname
      .replace(/^\/../, (locale) => locale.toLowerCase())
      .replace(/\/+$/, "");
    return clean === url.pathname ? next() : redirect(301, clean + url.search);
  }
  // Files, server functions and the machine paths are no pages.
  if (/^\/(?:api\/|sitemaps\/|health$|[_@])|\./.test(url.pathname))
    return next();
  const path = url.pathname === "/" ? "" : url.pathname;
  return redirect(
    302,
    `/${visitorLocale(request.headers)}${path}${url.search}`,
  );
};

// Crawlers for AI models get one page at a time in this many milliseconds, robots.txt asks for the same. Every job page
// is a random read on a slow disk, and one of them asked for ten a second.
const CRAWLER =
  /ClaudeBot|GPTBot|CCBot|Bytespider|Amazonbot|meta-externalagent/;
const CRAWLER_PAUSE = 10_000;
const crawlers = new Map<string, number>();
const slowCrawlers: StartMiddleware = (event, next) => {
  const name = CRAWLER.exec(event.request.headers.get("user-agent") ?? "")?.[0];
  if (!name || new URL(event.request.url).pathname.includes(".")) return next();
  const now = performance.now();
  if (now < (crawlers.get(name) ?? 0))
    return new Response(null, {
      status: 429,
      headers: { "retry-after": String(CRAWLER_PAUSE / 1000) },
    });
  crawlers.set(name, now + CRAWLER_PAUSE);
  return next();
};

// Sign in runs in the API. Forwarding /auth here keeps its cookies first party on this site,
// and the browser still never talks to the API directly.
const authProxy: StartMiddleware = async (event, next) => {
  const url = new URL(event.request.url);
  if (!url.pathname.startsWith("/auth/")) return next();
  const request = event.request;
  const response = await fetch(
    `${env.WR_API_URL}${url.pathname}${url.search}`,
    {
      method: request.method,
      headers: { cookie: request.headers.get("cookie") ?? "" },
      redirect: "manual",
    },
  );
  // A slow sign in, a reload or Back ends in an API error, the visitor gets the sign in page again.
  if (response.status < 400 || !url.pathname.endsWith("/callback"))
    return response;
  const locale = visitorLocale(request.headers);
  return new Response(null, {
    status: 303,
    headers: {
      location: localizedHref(locale, "/signin", undefined, { error: "1" }),
    },
  });
};

/** Passes a request on to the API with only the named headers. */
async function forward(
  request: Request,
  target: string,
  names: string[],
  cookie?: string,
) {
  const headers = new Headers({ accept: "application/json" });
  for (const name of names) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (cookie) headers.set("cookie", cookie);
  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.arrayBuffer();
  return fetch(`${env.WR_API_URL}${target}`, {
    method: request.method,
    headers,
    body,
    redirect: "manual",
  });
}

// The user's local agent reaches its account through this site: /agent/token trades its sign in code,
// /agent/v1/me/... carries its bearer token. Only those paths, the API stays private otherwise.
const agentProxy: StartMiddleware = async (event, next) => {
  const url = new URL(event.request.url);
  const path = url.pathname;
  const target =
    path === "/agent/token"
      ? path
      : path.startsWith("/agent/v1/me/") || path === "/agent/v1/me"
        ? path.slice("/agent".length)
        : null;
  if (!target) return next();
  return forward(event.request, target + url.search, [
    "authorization",
    "content-type",
    "user-agent",
  ]);
};

// The phone app. It reads jobs as a visitor does, under the same limits, and acts for its user with the session it
// signed in for, sent as a bearer token. The page's own cookies count for nothing here.
const APP_JOBS = /^\/v1\/jobs(?:\/facets|\/\d+(?:\/translation)?)?$/;
const APP_READS = /^\/v1\/jobs(?:\/\d+)?$/;
const appProxy: StartMiddleware = async (event, next) => {
  const url = new URL(event.request.url);
  if (!url.pathname.startsWith("/app/")) return next();
  const request = event.request;
  const path = url.pathname.slice("/app".length);
  if (APP_JOBS.test(path) && request.method === "GET") {
    if (APP_READS.test(path))
      try {
        await admitReads(1, request);
      } catch {
        return new Response(null, { status: 429 });
      }
    // One read is one page of the list, without the ads' texts.
    url.searchParams.delete("texts");
    const limit = Number(url.searchParams.get("limit")) || PAGE_SIZE;
    url.searchParams.set("limit", String(Math.min(limit, PAGE_SIZE)));
    return forward(request, path + url.search, []);
  }
  const token = /^Bearer ([\w-]+)$/.exec(
    request.headers.get("authorization") ?? "",
  )?.[1];
  const account = path === "/v1/me" || path.startsWith("/v1/me/");
  if (!token) return new Response(null, { status: account ? 401 : 404 });
  const cookie = `session=${token}`;
  if (account)
    return forward(request, path + url.search, ["content-type"], cookie);
  if (path !== "/auth/logout" || request.method !== "POST")
    return new Response(null, { status: 404 });
  const ended = await forward(request, path, [], cookie);
  return new Response(null, { status: ended.status < 400 ? 204 : 502 });
};

// Stripe's events. The API checks the signature over the exact bytes, so they pass through untouched.
const stripeProxy: StartMiddleware = async (event, next) => {
  const request = event.request;
  if (
    request.method !== "POST" ||
    new URL(request.url).pathname !== "/stripe/events"
  )
    return next();
  return fetch(`${env.WR_API_URL}/stripe/events`, {
    method: "POST",
    headers: {
      "stripe-signature": request.headers.get("stripe-signature") ?? "",
    },
    body: await request.arrayBuffer(),
  });
};

// The employers' logos lie in the API's database.
const logoProxy: StartMiddleware = async (event, next) => {
  const path = new URL(event.request.url).pathname;
  if (!/^\/logos\/[0-9a-f]{64}\.png$/.test(path)) return next();
  return fetch(`${env.WR_API_URL}${path}`);
};

// A job page answers another title after the id, or the other detail route, with a redirect to its own
// address. The router writes every server render redirect as 302, a job's address change is permanent.
const JOB_PAGE =
  /^\/(?:de\/(?:stellen|projekte)|en\/(?:jobs|freelance))\/(\d+)/;
const permanentJobRedirect: StartMiddleware = async (event, next) => {
  const response = await next();
  const path = new URL(event.request.url).pathname;
  const target = response.headers.get("location") ?? "";
  const id = JOB_PAGE.exec(path)?.[1];
  if (response.status !== 302 || !id) return response;
  if (JOB_PAGE.exec(target.replace(/^https?:\/\/[^/]+/, ""))?.[1] !== id)
    return response;
  return new Response(response.body, {
    status: 301,
    headers: response.headers,
  });
};

// A signed in page holds personal data, the browser must not show it again after a sign out.
const privatePages: StartMiddleware = async (event, next) => {
  const response = await next();
  if (
    !/(?:^|;\s*)session=/.test(event.request.headers.get("cookie") ?? "") ||
    !response.headers.get("content-type")?.startsWith("text/html")
  )
    return response;
  const headers = new Headers(response.headers);
  headers.set("cache-control", "private, no-store");
  return new Response(response.body, { status: response.status, headers });
};

// No other site may show our pages in a frame, where a click lands on what it lays over them. Scripts get no policy, the
// page's own start inline.
const SECURITY = {
  "strict-transport-security": "max-age=31536000",
  "x-content-type-options": "nosniff",
  "x-frame-options": "SAMEORIGIN",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "cross-origin-opener-policy": "same-origin-allow-popups",
  "content-security-policy":
    "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
};
const secured: StartMiddleware = async (event, next) => {
  const response = await next();
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY))
    if (!headers.has(name)) headers.set(name, value);
  return new Response(response.body, { status: response.status, headers });
};

export default [
  secured,
  slowCrawlers,
  privatePages,
  createAPIHandler(routes),
  permanentJobRedirect,
  authProxy,
  agentProxy,
  appProxy,
  stripeProxy,
  logoProxy,
  localeRedirect,
] satisfies StartMiddleware[];
