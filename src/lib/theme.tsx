import { cookieStorage, makePersisted } from "@solid-primitives/storage";
import { isServer } from "@solidjs/web";
import {
  createContext,
  createSignal,
  useContext,
  type ParentProps,
} from "solid-js";
import type { MessageKey } from "../i18n";

export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_OPTIONS: {
  theme: Theme;
  icon: string;
  label: MessageKey;
}[] = [
  { theme: "light", icon: "icon-[lucide--sun]", label: "THEME.LIGHT" },
  { theme: "dark", icon: "icon-[lucide--moon]", label: "THEME.DARK" },
  { theme: "system", icon: "icon-[lucide--monitor]", label: "THEME.SYSTEM" },
];

const toTheme = (value: string | null): Theme =>
  THEMES.find((theme) => theme === value) ?? "system";

/** The theme lives in a cookie, so the server renders it and nothing flashes. */
export const themeCookie = () => toTheme(cookieStorage.getItem("theme"));

/** `color-scheme` for <html>, empty for system so the stylesheet's `light dark` applies. */
export const colorScheme = (theme: Theme) => (theme === "system" ? "" : theme);

type ThemeState = {
  theme: () => Theme;
  /** Switches with a circle reveal growing from the click. */
  choose: (next: Theme, event: MouseEvent) => void;
};

const ThemeContext = createContext<ThemeState | null>(null);

export function ThemeProvider(props: ParentProps) {
  // The server reads the cookie once, a write during the server render is not allowed.
  const initial = createSignal<Theme>(themeCookie());
  const [theme, setTheme] = isServer
    ? initial
    : makePersisted(initial, {
        name: "theme",
        storage: cookieStorage,
        storageOptions: { path: "/", maxAge: 31536000, sameSite: "Lax" },
        serialize: (value) => value,
        deserialize: toTheme,
      });
  const choose = (next: Theme, event: MouseEvent) => {
    const root = document.documentElement;
    root.style.setProperty("--reveal-x", `${event.clientX}px`);
    root.style.setProperty("--reveal-y", `${event.clientY}px`);
    setTheme(next);
    document.startViewTransition(() => {
      root.style.colorScheme = colorScheme(next);
    });
  };
  return (
    <ThemeContext value={{ theme, choose }}>{props.children}</ThemeContext>
  );
}

export function useTheme(): ThemeState {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme needs a ThemeProvider above it");
  return ctx;
}
