import { useLocation } from "@solidjs/router";
import { For } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { switchLocaleHref } from "@/i18n/routing";
import { LANGUAGES } from "@/lib/config/constants";
import { toggleVariants } from "@/components/ui/toggle";
import { cn } from "@/lib/utils/cn";
import { SettingsSection } from "./settings-section";

export function LanguageSettings() {
  const t = useT();
  const locale = useLocale();
  const location = useLocation();
  return (
    <SettingsSection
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
            class={cn(
              toggleVariants({ variant: "outline" }),
              "aria-[current=true]:bg-muted",
            )}
            aria-current={locale() === language.locale ? "true" : undefined}
          >
            <span
              class={[language.flag, "h-3.5 w-5 rounded-sm"]}
              aria-hidden="true"
            />
            {t(language.label)}
          </a>
        )}
      </For>
    </SettingsSection>
  );
}
