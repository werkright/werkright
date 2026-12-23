import * as i18n from "@solid-primitives/i18n";
import {
  createContext,
  createMemo,
  useContext,
  type ParentProps,
} from "solid-js";
import en from "./en.json";

export const LOCALES = ["de", "en"] as const;
export type Locale = (typeof LOCALES)[number];
const DEFAULT_LOCALE: Locale = LOCALES[0];

type Dictionary = i18n.Flatten<typeof en>;
/** Keys that hold a sentence, not a whole section. */
export type MessageKey = {
  [K in keyof Dictionary]: Dictionary[K] extends string ? K : never;
}[keyof Dictionary];

// Only the active language is loaded, the other dictionary never reaches the browser.
const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: async () => i18n.flatten((await import("./en.json")).default),
  de: async () => i18n.flatten((await import("./de.json")).default),
};

const isLocale = (v: string | undefined): v is Locale =>
  LOCALES.some((locale) => locale === v);

/** The locale is the first path segment, so server and browser always agree on it. */
export function localeOf(pathname: string): Locale {
  const first = pathname.split("/")[1];
  return isLocale(first) ? first : DEFAULT_LOCALE;
}

/** The first language of an Accept-Language header that we serve, English for anyone who reads neither. */
export function pickLocale(acceptLanguage: string | null): Locale {
  const tags = (acceptLanguage ?? "")
    .split(",")
    .map((part) => part.split(";")[0]?.trim().slice(0, 2).toLowerCase());
  return tags.find(isLocale) ?? "en";
}

type I18n = { locale: () => Locale; t: i18n.Translator<Dictionary> };

const I18nContext = createContext<I18n | null>(null);

/** Must sit inside a `<Loading>` boundary, the dictionary loads asynchronously. */
export function I18nProvider(props: ParentProps<{ locale: Locale }>) {
  const dict = createMemo(() => dictionaries[props.locale]());
  const t = i18n.translator(dict, i18n.resolveTemplate, i18n.missingKeyAsPath);
  return (
    <I18nContext value={{ locale: () => props.locale, t }}>
      {props.children}
    </I18nContext>
  );
}

function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx)
    throw new Error("useT and useLocale need an I18nProvider above them");
  return ctx;
}

type PluralKey = MessageKey extends infer K
  ? K extends `${infer Base}_ONE`
    ? Base
    : never
  : never;

/** The `_ONE` or `_OTHER` text of a counted message, by the language's plural rules. */
export function usePlural() {
  const ctx = useI18n();
  return (key: PluralKey, n: number) => {
    const one = new Intl.PluralRules(ctx.locale()).select(n) === "one";
    return ctx.t(one ? `${key}_ONE` : `${key}_OTHER`, { n });
  };
}

export const useT = () => useI18n().t;
export const useLocale = () => useI18n().locale;
