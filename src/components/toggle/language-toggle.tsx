import { useLocation } from "@solidjs/router";
import { For } from "solid-js";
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
      <Tooltip>
        <TooltipTrigger
          aria-label={t("COMMON.SWITCH_LANGUAGE")}
          render={(trigger) => (
            <DropdownMenuTrigger
              {...trigger}
              render={(menu) => (
                <Button {...menu} variant="ghost" size="icon-sm" />
              )}
            >
              <span
                class={[current()?.flag, "h-3.5 w-5 rounded-sm"]}
                aria-hidden="true"
              />
            </DropdownMenuTrigger>
          )}
        />
        <TooltipContent>{t("COMMON.SWITCH_LANGUAGE")}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end">
        <For each={LANGUAGES}>
          {(language) => (
            <DropdownMenuItem
              render={(item) => (
                <a
                  {...item}
                  hreflang={language.locale}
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
              {t(language.label)}
            </DropdownMenuItem>
          )}
        </For>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
