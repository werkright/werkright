import { useLocation } from "@solidjs/router";
import { createEffect, type ParentProps } from "solid-js";
import { I18nProvider, isLocale } from "../../../i18n";

/** The locale is the first path segment, so server and browser always agree on it. */
export function LocalizedProvider(props: ParentProps) {
  const location = useLocation();
  const locale = () => {
    const first = location.pathname.split("/")[1];
    return isLocale(first) ? first : "en";
  };
  // The document is rendered once on the server, client navigation updates lang.
  createEffect(locale, (lang) => {
    document.documentElement.lang = lang;
  });
  return <I18nProvider locale={locale()}>{props.children}</I18nProvider>;
}
