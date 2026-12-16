import { useLocation } from "@solidjs/router";
import { For } from "solid-js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip } from "@/components/ui/tooltip";
import { useLocale, useT } from "@/i18n";
import { switchLocaleHref } from "@/i18n/routing";
import { LANGUAGES } from "@/lib/config/constants";

export function LanguageToggle() {
  const t = useT();
  const locale = useLocale();
  const location = useLocation();
  const current = () =>
    LANGUAGES.find((language) => language.locale === locale());
  return (
    <DropdownMenu>
      <Tooltip
        label={t("COMMON.SWITCH_LANGUAGE")}
        render={(trigger) => (
          <DropdownMenuTrigger {...trigger}>
            <span
              class={[current()?.flag, "h-3.5 w-5 rounded-sm"]}
              aria-hidden="true"
            />
          </DropdownMenuTrigger>
        )}
      />
      <DropdownMenuContent>
        <For each={LANGUAGES}>
          {(language) => (
            <DropdownMenuLinkItem
              hreflang={language.locale}
              href={switchLocaleHref(
                location.pathname,
                location.search,
                locale(),
                language.locale,
              )}
            >
              <span
                class={[language.flag, "h-3.5 w-5 rounded-sm"]}
                aria-hidden="true"
              />
              {t(language.label)}
            </DropdownMenuLinkItem>
          )}
        </For>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
