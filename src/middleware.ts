import type { StartMiddleware } from "@solidjs/vite-plugin";
import { env } from "virtual:solid-env/server";
import * as v from "valibot";
import { pickLocale } from "./i18n";
import { MailInput, savedSearchMail } from "./server/saved-search-mail";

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

// The API sends the saved search mails and asks the site for their text, so wording and links stay the site's. Every
// request through Traefik carries X-Forwarded-For, so this answers only calls from inside the stack.
const savedSearchMailRender: StartMiddleware = async (event, next) => {
  const request = event.request;
  if (new URL(request.url).pathname !== "/internal/saved-search-mail")
    return next();
  if (request.method !== "POST" || request.headers.has("x-forwarded-for"))
    return new Response(null, { status: 404 });
  const input = v.safeParse(MailInput, await request.json().catch(() => null));
  if (!input.success) return new Response(null, { status: 400 });
  return Response.json(savedSearchMail(input.output));
};

export default [
  savedSearchMailRender,
  authProxy,
  localeRedirect,
] satisfies StartMiddleware[];
