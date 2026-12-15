import { useT } from "../../../i18n";
import { downloadFile } from "../../../lib/utils/download";
import { useCollections } from "../../provider/state/collections-provider";
import { buttonVariants } from "../../ui/button";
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
      <button
        type="button"
        class={buttonVariants("outline")}
        onClick={() =>
          downloadFile(
            JSON.stringify(collections.store, null, 2),
            "werkright-data.json",
            "application/json",
          )
        }
      >
        <span class="icon-[lucide--download] size-4" aria-hidden="true" />
        {t("SETTINGS.EXPORT")}
      </button>
      <button
        type="button"
        class={[buttonVariants("ghost"), "text-destructive"]}
        onClick={() => {
          if (window.confirm(t("SETTINGS.CLEAR_CONFIRM"))) collections.clear();
        }}
      >
        <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
        {t("SETTINGS.CLEAR")}
      </button>
    </SettingsSection>
  );
}
