import { For } from "solid-js";
import { useTheme } from "@/components/provider/app/theme-provider";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { useT } from "@/i18n";
import { THEME_OPTIONS, THEMES } from "@/lib/config/constants";
import { SettingsSection } from "./settings-section";

export function AppearanceSettings() {
  const t = useT();
  const theme = useTheme();
  return (
    <SettingsSection
      title={t("SETTINGS.APPEARANCE")}
      text={t("SETTINGS.APPEARANCE_TEXT")}
    >
      <ToggleGroup value={[theme.theme()]}>
        <For each={THEME_OPTIONS}>
          {(item) => (
            <Toggle
              value={item.theme}
              variant="outline"
              onClick={(event) => {
                const next = THEMES.find((value) => value === item.theme);
                if (next) theme.choose(next, event);
              }}
            >
              <span class={[item.icon, "size-4"]} aria-hidden="true" />
              {t(item.label)}
            </Toggle>
          )}
        </For>
      </ToggleGroup>
    </SettingsSection>
  );
}
