import { cookieStorage, makePersisted } from "@solid-primitives/storage";
import { createSignal } from "solid-js";

export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

const toTheme = (value: string | null): Theme =>
  THEMES.find((theme) => theme === value) ?? "system";

/** The theme lives in a cookie, so the server renders it and nothing flashes. */
export const themeCookie = () => toTheme(cookieStorage.getItem("theme"));

export const useTheme = () =>
  makePersisted(createSignal<Theme>("system"), {
    name: "theme",
    storage: cookieStorage,
    storageOptions: { path: "/", maxAge: 31536000, sameSite: "Lax" },
    serialize: (theme) => theme,
    deserialize: toTheme,
  });

/** `color-scheme` for <html>, empty for system so the stylesheet's `light dark` applies. */
export const colorScheme = (theme: Theme) => (theme === "system" ? "" : theme);
