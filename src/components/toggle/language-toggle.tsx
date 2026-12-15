import { useLocation } from "@solidjs/router";
import { For } from "solid-js";
import { useLocale, useT, type Locale, type MessageKey } from "../../i18n";
import { switchLocaleHref } from "../../i18n/routing";
import { DropdownMenu, menuItemClass } from "../ui/dropdown-menu";

const LANGUAGES: { locale: Locale; flag: string; label: MessageKey }[] = [
  { locale: "en", flag: "icon-[flag--us-4x3]", label: "LANGUAGE.EN" },
  { locale: "de", flag: "icon-[flag--de-4x3]", label: "LANGUAGE.DE" },
];

export function LanguageToggle() {
  const t = useT();
  const locale = useLocale();
  const location = useLocation();
  const current = () =>
    LANGUAGES.find((language) => language.locale === locale());

  return (
    <DropdownMenu
      label={t("COMMON.SWITCH_LANGUAGE")}
      trigger={
        <span
          class={[current()?.flag, "h-3.5 w-5 rounded-sm"]}
          aria-hidden="true"
        />
      }
    >
      <For each={LANGUAGES}>
        {(language) => (
          <a
            role="menuitem"
            hreflang={language.locale}
            href={switchLocaleHref(
              location.pathname,
              location.search,
              locale(),
              language.locale,
            )}
            class={menuItemClass}
          >
            <span
              class={[language.flag, "h-3.5 w-5 rounded-sm"]}
              aria-hidden="true"
            />
            {t(language.label)}
          </a>
        )}
      </For>
    </DropdownMenu>
  );
}
