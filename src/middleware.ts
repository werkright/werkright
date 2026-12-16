import type { StartMiddleware } from "@solidjs/vite-plugin";
import { env } from "virtual:solid-env/server";
import { pickLocale } from "./i18n";

// Every page lives under /de or /en, the bare root goes to the browser's language.
const localeRedirect: StartMiddleware = (event, next) => {
  const url = new URL(event.request.url);
  if (url.pathname === "/") {
    // Relative, so the scheme and host the visitor used survive the proxy in front of us.
    const location = `/${pickLocale(event.request.headers.get("accept-language"))}${url.search}`;
    return new Response(null, { status: 302, headers: { location } });
  }
  return next();
};

// Sign in runs in the API. Forwarding /auth here keeps its cookies first party on this site,
// and the browser still never talks to the API directly.
const authProxy: StartMiddleware = (event, next) => {
  const url = new URL(event.request.url);
  if (!url.pathname.startsWith("/auth/")) return next();
  const request = event.request;
  return fetch(`${env.WR_API_URL}${url.pathname}${url.search}`, {
    method: request.method,
    headers: { cookie: request.headers.get("cookie") ?? "" },
    redirect: "manual",
  });
};

// Generated company logos come from the API, served here so the browser still only talks to this site.
const logoProxy: StartMiddleware = (event, next) => {
  const url = new URL(event.request.url);
  if (!url.pathname.startsWith("/logos/")) return next();
  return fetch(`${env.WR_API_URL}/v1${url.pathname}`);
};

export default [
  authProxy,
  logoProxy,
  localeRedirect,
] satisfies StartMiddleware[];
