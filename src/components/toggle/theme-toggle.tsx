import { For } from "solid-js";
import { useT } from "../../i18n";
import { THEME_OPTIONS } from "../../lib/config/constants";
import { useTheme } from "../provider/app/theme-provider";
import { DropdownMenu, menuItemClass } from "../ui/dropdown-menu";

export function ThemeToggle() {
  const t = useT();
  const theme = useTheme();
  const icon = () =>
    THEME_OPTIONS.find((option) => option.theme === theme.theme())?.icon;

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
            onClick={(event) => theme.choose(option.theme, event)}
          >
            <span class={[option.icon, "size-4"]} aria-hidden="true" />
            {t(option.label)}
          </button>
        )}
      </For>
    </DropdownMenu>
  );
}
