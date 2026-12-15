import type { StartMiddleware } from '@solidjs/vite-plugin';
import { pickLocale } from './i18n';

// Every page lives under /de or /en, the bare root goes to the browser's language.
const localeRedirect: StartMiddleware = (event, next) => {
  const url = new URL(event.request.url);
  if (url.pathname === '/') {
    // Relative, so the scheme and host the visitor used survive the proxy in front of us.
    const location = `/${pickLocale(event.request.headers.get('accept-language'))}${url.search}`;
    return new Response(null, { status: 302, headers: { location } });
  }
  return next();
};

export default [localeRedirect] satisfies StartMiddleware[];
