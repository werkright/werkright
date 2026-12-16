import { For } from "solid-js";
import { useTheme } from "@/components/provider/app/theme-provider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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
      <ToggleGroup
        variant="outline"
        spacing={1}
        class="flex-wrap"
        value={[theme.theme()]}
        onValueChange={(value, details) => {
          const next = THEMES.find((item) => item === value[0]);
          if (next && details.event instanceof MouseEvent)
            theme.choose(next, details.event);
        }}
      >
        <For each={THEME_OPTIONS}>
          {(item) => (
            <ToggleGroupItem value={item.theme}>
              <span class={[item.icon, "size-4"]} aria-hidden="true" />
              {t(item.label)}
            </ToggleGroupItem>
          )}
        </For>
      </ToggleGroup>
    </SettingsSection>
  );
}
