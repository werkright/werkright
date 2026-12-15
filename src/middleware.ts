import type { StartMiddleware } from '@solidjs/vite-plugin';
import { pickLocale } from './i18n';

// Every page lives under /de or /en, the bare root goes to the browser's language.
const localeRedirect: StartMiddleware = (event, next) => {
  const url = new URL(event.request.url);
  if (url.pathname === '/') {
    url.pathname = `/${pickLocale(event.request.headers.get('accept-language'))}`;
    return Response.redirect(url, 302);
  }
  return next();
};

export default [localeRedirect] satisfies StartMiddleware[];
