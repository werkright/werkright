import { env } from "virtual:solid-env/client";
import { useT } from "@/i18n";
import { downloadFile } from "@/lib/utils/download";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import { SettingsSection } from "./settings-section";

export function DataSettings() {
  const t = useT();
  const collections = useCollections();
  return (
    <SettingsSection
      title={t("SETTINGS.DATA")}
      text={t("SETTINGS.DATA_TEXT", {
        saved: collections.counts.saved(),
        applications: collections.counts.applications(),
      })}
    >
      <Button
        variant="outline"
        onClick={() =>
          downloadFile(
            JSON.stringify(collections.store, null, 2),
            `${env.VITE_APP_NAME}-data.json`,
            "application/json",
          )
        }
      >
        <span class="icon-[lucide--download] size-4" aria-hidden="true" />
        {t("SETTINGS.EXPORT")}
      </Button>
      <Button
        variant="ghost"
        class="text-destructive"
        onClick={() => {
          if (window.confirm(t("SETTINGS.CLEAR_CONFIRM"))) collections.clear();
        }}
      >
        <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
        {t("SETTINGS.CLEAR")}
      </Button>
    </SettingsSection>
  );
}
