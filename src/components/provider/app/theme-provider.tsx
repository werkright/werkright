import { cookieStorage } from "@solid-primitives/storage";
import { THEME_COOKIE } from "../../../lib/config/constants";
import { colorScheme, themeCookie } from "../../../lib/theme/theme";
import type { Theme } from "../../../lib/types";
import {
  createContext,
  createSignal,
  useContext,
  type ParentProps,
} from "solid-js";

type ThemeState = {
  theme: () => Theme;
  /** Switches with a circle reveal growing from the click. */
  choose: (next: Theme, event: MouseEvent) => void;
};

const ThemeContext = createContext<ThemeState | null>(null);

export function ThemeProvider(props: ParentProps) {
  // Server and browser both start from the cookie, only a choice writes it.
  const [theme, setTheme] = createSignal<Theme>(themeCookie());
  const choose = (next: Theme, event: MouseEvent) => {
    const root = document.documentElement;
    root.style.setProperty("--reveal-x", `${event.clientX}px`);
    root.style.setProperty("--reveal-y", `${event.clientY}px`);
    setTheme(next);
    cookieStorage.setItem(THEME_COOKIE, next, {
      path: "/",
      maxAge: 31536000,
      sameSite: "Lax",
    });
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
