import { cookieStorage } from "@solid-primitives/storage";
import type { Locale } from "@/i18n";
import { COOKIE_OPTIONS, LANGUAGE_COOKIE } from "@/lib/config/constants";

/** Keeps the chosen language for the next visit without one in the address. */
export const rememberLocale = (locale: Locale) =>
  cookieStorage.setItem(LANGUAGE_COOKIE, locale, COOKIE_OPTIONS);
