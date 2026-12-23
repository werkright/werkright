import { useLocation } from "@solidjs/router";
import { For, Show } from "solid-js";
import { useTheme } from "@/components/provider/app/theme-provider";
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useLocale, useT } from "@/i18n";
import { switchLocaleHref } from "@/i18n/routing";
import { LANGUAGES, THEME_OPTIONS } from "@/lib/config/constants";
import { rememberLocale } from "@/lib/utils/locale";

/** The language and theme entries inside a menu. */
export function PreferenceItems() {
  const t = useT();
  const locale = useLocale();
  const location = useLocation();
  const theme = useTheme();
  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuLabel>{t("SETTINGS.LANGUAGE")}</DropdownMenuLabel>
        <For each={LANGUAGES}>
          {(language) => (
            <DropdownMenuItem
              onClick={() => rememberLocale(language.locale)}
              render={(item) => (
                <a
                  {...item}
                  hreflang={language.locale}
                  aria-current={
                    language.locale === locale() ? "true" : undefined
                  }
                  href={switchLocaleHref(
                    location.pathname,
                    location.search,
                    locale(),
                    language.locale,
                  )}
                />
              )}
            >
              <span
                class={[language.flag, "h-3.5 w-5 rounded-sm"]}
                aria-hidden="true"
              />
              <span class="flex-1">{t(language.label)}</span>
              <Show when={language.locale === locale()}>
                <span class="icon-[lucide--check] size-4" aria-hidden="true" />
              </Show>
            </DropdownMenuItem>
          )}
        </For>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuLabel>{t("SETTINGS.THEME")}</DropdownMenuLabel>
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
      </DropdownMenuGroup>
    </>
  );
}
