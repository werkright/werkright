import { For } from "solid-js";
import { useTheme } from "@/components/provider/app/theme-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip } from "@/components/ui/tooltip";
import { useT } from "@/i18n";
import { THEME_OPTIONS } from "@/lib/config/constants";

export function ThemeToggle() {
  const t = useT();
  const theme = useTheme();
  const icon = () =>
    THEME_OPTIONS.find((option) => option.theme === theme.theme())?.icon;
  return (
    <DropdownMenu>
      <Tooltip
        label={t("COMMON.TOGGLE_THEME")}
        render={(trigger) => (
          <DropdownMenuTrigger {...trigger}>
            <span class={[icon(), "size-4"]} aria-hidden="true" />
          </DropdownMenuTrigger>
        )}
      />
      <DropdownMenuContent>
        <For each={THEME_OPTIONS}>
          {(option) => (
            <DropdownMenuItem
              onClick={(event) => theme.choose(option.theme, event)}
            >
              <span class={[option.icon, "size-4"]} aria-hidden="true" />
              {t(option.label)}
            </DropdownMenuItem>
          )}
        </For>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
