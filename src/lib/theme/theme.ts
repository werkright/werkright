import { cookieStorage } from "@solid-primitives/storage";
import { THEME_COOKIE, THEMES } from "@/lib/config/constants";
import type { Theme } from "@/lib/types";

export const toTheme = (value: string | null): Theme =>
  THEMES.find((theme) => theme === value) ?? "system";

/** The theme lives in a cookie, so the server renders it and nothing flashes. */
export const themeCookie = () => toTheme(cookieStorage.getItem(THEME_COOKIE));

/** `color-scheme` for <html>, empty for system so the stylesheet's `light dark` applies. */
export const colorScheme = (theme: Theme) => (theme === "system" ? "" : theme);
