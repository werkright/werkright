import * as i18n from "@solid-primitives/i18n";
import type { JSX } from "@solidjs/web";
import { render } from "@werkright/solid-email/render";
import { env } from "virtual:solid-env/client";
import mailCss from "@/components/email/mail.css?inline";
import type { Locale } from "@/i18n";
import de from "@/i18n/de.json";
import en from "@/i18n/en.json";

const translators = {
  en: i18n.translator(() => i18n.flatten(en), i18n.resolveTemplate),
  de: i18n.translator(() => i18n.flatten(de), i18n.resolveTemplate),
};

/** What every mail template writes with: the user's language, its plural rules and absolute links to the site. */
export function mailContext(locale: Locale) {
  const plural = new Intl.PluralRules(locale);
  return {
    locale,
    app: env.VITE_APP_NAME,
    t: translators[locale],
    /** `ONE` or `OTHER`, the suffix of a message key with a count. */
    form: (n: number) => (plural.select(n) === "one" ? "ONE" : "OTHER"),
    url: (href: string) => `${env.VITE_SITE_URL}${href}`,
  };
}

/** A template as mail HTML, its Tailwind classes inlined from `mail.css`. */
export const renderMail = (mail: () => JSX.Element) =>
  render(mail, { css: mailCss });
