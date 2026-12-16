import { env } from "virtual:solid-env/client";
import { useT } from "@/i18n";
import { downloadFile } from "@/lib/utils/download";
import { useCollections } from "@/components/provider/state/collections-provider";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
      <AlertDialog>
        <AlertDialogTrigger variant="ghost" class="text-destructive">
          <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
          {t("SETTINGS.CLEAR")}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>{t("SETTINGS.CLEAR_CONFIRM")}</AlertDialogTitle>
          <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialogClose variant="outline">
              {t("COMMON.CANCEL")}
            </AlertDialogClose>
            <AlertDialogClose
              variant="destructive"
              onClick={() => collections.clear()}
            >
              {t("SETTINGS.CLEAR")}
            </AlertDialogClose>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsSection>
  );
}
