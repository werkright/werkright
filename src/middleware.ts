import type { StartMiddleware } from "@solidjs/vite-plugin";
import { env } from "virtual:solid-env/server";
import { pickLocale } from "./i18n";
import { createAPIHandler } from "filesystem-routing/api";
import routes from "virtual:file-routes";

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
  const request = event.request;
  const headers = new Headers({ accept: "application/json" });
  for (const name of ["authorization", "content-type"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.arrayBuffer();
  return fetch(`${env.WR_API_URL}${target}${url.search}`, {
    method: request.method,
    headers,
    body,
  });
};

// A job page answers another title after the id with a redirect to its own address. The router writes every
// server render redirect as 302, a job's address change is permanent, so search engines move it over.
const JOB_PAGE = /^\/(?:de\/stellen|en\/jobs)\/\d+/;
const permanentJobRedirect: StartMiddleware = async (event, next) => {
  const response = await next();
  const path = new URL(event.request.url).pathname;
  const target = response.headers.get("location") ?? "";
  if (response.status !== 302 || !JOB_PAGE.test(path)) return response;
  if (
    target.replace(/^https?:\/\/[^/]+/, "").split("-")[0] !== path.split("-")[0]
  )
    return response;
  return new Response(response.body, {
    status: 301,
    headers: response.headers,
  });
};

export default [
  createAPIHandler(routes),
  permanentJobRedirect,
  authProxy,
  agentProxy,
  localeRedirect,
] satisfies StartMiddleware[];
