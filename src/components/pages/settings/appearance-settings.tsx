import { For } from "solid-js";
import { useT } from "../../../i18n";
import { THEME_OPTIONS } from "../../../lib/config/constants";
import { useTheme } from "../../provider/app/theme-provider";
import { SettingsSection, optionClass } from "./settings-section";

export function AppearanceSettings() {
  const t = useT();
  const theme = useTheme();
  return (
    <SettingsSection
      title={t("SETTINGS.APPEARANCE")}
      text={t("SETTINGS.APPEARANCE_TEXT")}
    >
      <For each={THEME_OPTIONS}>
        {(item) => (
          <button
            type="button"
            class={optionClass}
            aria-current={theme.theme() === item.theme ? "true" : undefined}
            onClick={(event) => theme.choose(item.theme, event)}
          >
            <span class={[item.icon, "size-4"]} aria-hidden="true" />
            {t(item.label)}
          </button>
        )}
      </For>
    </SettingsSection>
  );
}
