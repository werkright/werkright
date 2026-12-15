import { For } from "solid-js";
import { useT, type MessageKey } from "../../i18n";
import { colorScheme, useTheme, type Theme } from "../../lib/theme";
import { DropdownMenu, menuItemClass } from "../ui/dropdown-menu";

const THEME_OPTIONS: { theme: Theme; icon: string; label: MessageKey }[] = [
  { theme: "light", icon: "icon-[lucide--sun]", label: "THEME.LIGHT" },
  { theme: "dark", icon: "icon-[lucide--moon]", label: "THEME.DARK" },
  { theme: "system", icon: "icon-[lucide--monitor]", label: "THEME.SYSTEM" },
];

export function ThemeToggle() {
  const t = useT();
  const [theme, setTheme] = useTheme();
  const icon = () =>
    THEME_OPTIONS.find((option) => option.theme === theme())?.icon;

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
    <DropdownMenu
      label={t("COMMON.TOGGLE_THEME")}
      trigger={<span class={[icon(), "size-4"]} aria-hidden="true" />}
    >
      <For each={THEME_OPTIONS}>
        {(option) => (
          <button
            type="button"
            role="menuitem"
            class={menuItemClass}
            onClick={(event) => choose(option.theme, event)}
          >
            <span class={[option.icon, "size-4"]} aria-hidden="true" />
            {t(option.label)}
          </button>
        )}
      </For>
    </DropdownMenu>
  );
}
