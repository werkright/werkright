import { useLocation } from "@solidjs/router";
import { For } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { switchLocaleHref } from "@/i18n/routing";
import { LANGUAGES } from "@/lib/config/constants";
import { rememberLocale } from "@/lib/utils/locale";
import { toggleVariants } from "@/components/ui/toggle";
import { cn } from "@/lib/utils/cn";
import { SettingsRow } from "./settings-row";

export function LanguageSettings() {
  const t = useT();
  const locale = useLocale();
  const location = useLocation();
  return (
    <SettingsRow
      title={t("SETTINGS.LANGUAGE")}
      text={t("SETTINGS.LANGUAGE_TEXT")}
    >
      <For each={LANGUAGES}>
        {(language) => (
          <a
            href={switchLocaleHref(
              location.pathname,
              location.search,
              locale(),
              language.locale,
            )}
            hreflang={language.locale}
            onClick={() => rememberLocale(language.locale)}
            class={cn(toggleVariants({ variant: "chip", size: "sm" }))}
            aria-current={locale() === language.locale ? "true" : undefined}
          >
            <span
              class={[language.flag, "h-3 w-4 rounded-xs"]}
              aria-hidden="true"
            />
            {t(language.label)}
          </a>
        )}
      </For>
    </SettingsRow>
  );
}
