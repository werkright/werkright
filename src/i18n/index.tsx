import * as i18n from "@solid-primitives/i18n";
import type { JSX } from "@solidjs/web";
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
type Args = Record<string, string | number>;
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

/** `{name}` placeholders, the same syntax as UnoRouter's next-intl messages. */
function fill(text: string, args?: Args): string {
  return args
    ? text.replace(/\{(\w+)\}/g, (all, k: string) =>
        k in args ? String(args[k]) : all,
      )
    : text;
}

export type Translate = ((key: MessageKey, args?: Args) => string) & {
  /** `<tag>text</tag>` in the message becomes JSX, like next-intl's `t.rich`. */
  rich: (key: MessageKey, tags: i18n.RichTextTags, args?: Args) => JSX.Element;
};

type I18n = { locale: () => Locale; t: Translate };

const I18nContext = createContext<I18n | null>(null);

/** Must sit inside a `<Loading>` boundary, the dictionary loads asynchronously. */
export function I18nProvider(props: ParentProps<{ locale: Locale }>) {
  const dict = createMemo(() => dictionaries[props.locale]());
  const raw = i18n.translator(dict);
  const t: Translate = Object.assign(
    (key: MessageKey, args?: Args) => fill(String(raw(key) ?? key), args),
    {
      rich: (key: MessageKey, tags: i18n.RichTextTags, args?: Args) =>
        i18n.richText(fill(String(raw(key) ?? key), args), tags),
    },
  );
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
