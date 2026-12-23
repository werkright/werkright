import { For, Show } from "solid-js";
import { useTheme } from "@/components/provider/app/theme-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useT } from "@/i18n";
import { THEME_OPTIONS } from "@/lib/config/constants";

export function ThemeToggle() {
  const t = useT();
  const theme = useTheme();
  const icon = () =>
    THEME_OPTIONS.find((option) => option.theme === theme.theme())?.icon;
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          aria-label={t("COMMON.TOGGLE_THEME")}
          render={(trigger) => (
            <DropdownMenuTrigger
              {...trigger}
              render={(menu) => (
                <Button {...menu} variant="ghost" size="icon-sm" />
              )}
            >
              <span class={[icon(), "size-4"]} aria-hidden="true" />
            </DropdownMenuTrigger>
          )}
        />
        <TooltipContent>{t("COMMON.TOGGLE_THEME")}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end">
        <For each={THEME_OPTIONS}>
          {(option) => (
            <DropdownMenuItem
              onClick={(event) => theme.choose(option.theme, event)}
            >
              <span class={[option.icon, "size-4"]} aria-hidden="true" />
              <span class="flex-1">{t(option.label)}</span>
              <Show when={option.theme === theme.theme()}>
                <span class="icon-[lucide--check] size-4" aria-hidden="true" />
              </Show>
            </DropdownMenuItem>
          )}
        </For>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
