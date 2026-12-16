import { useLocation } from "@solidjs/router";
import { createEffect, createMemo, type ParentProps } from "solid-js";
import { I18nProvider, localeOf } from "@/i18n";

export function LocalizedProvider(props: ParentProps) {
  const location = useLocation();
  // A memo, so a navigation inside one language does not reload the dictionary and suspend every t().
  const locale = createMemo(() => localeOf(location.pathname));
  // The document is rendered once on the server, client navigation updates lang.
  createEffect(locale, (lang) => {
    document.documentElement.lang = lang;
  });
  return <I18nProvider locale={locale()}>{props.children}</I18nProvider>;
}
