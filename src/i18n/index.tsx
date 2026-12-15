import * as i18n from "@solid-primitives/i18n";
import {
  createContext,
  createMemo,
  useContext,
  type ParentProps,
} from "solid-js";
import type en from "./en.json";

export type Locale = "de" | "en";
export const LOCALES: Locale[] = ["de", "en"];
export type Dictionary = i18n.Flatten<typeof en>;
/** Keys that hold a sentence, not a whole section. */
export type MessageKey = {
  [K in keyof Dictionary]: Dictionary[K] extends string ? K : never;
}[keyof Dictionary];

// Only the active language is loaded, the other dictionary never reaches the browser.
const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: async () => i18n.flatten((await import("./en.json")).default),
  de: async () => i18n.flatten((await import("./de.json")).default),
};

export const isLocale = (v: string | undefined): v is Locale =>
  v === "de" || v === "en";

export function pickLocale(acceptLanguage: string | null): Locale {
  return /^\s*de\b/i.test(acceptLanguage ?? "") ? "de" : "en";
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

export const useT = () => useI18n().t;
export const useLocale = () => useI18n().locale;
