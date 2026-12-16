import { createSignal } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useT } from "@/i18n";
import { downloadFile } from "@/lib/utils/download";
import { useCollections } from "@/components/provider/state/collections-provider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { SettingsSection } from "./settings-section";

export function DataSettings() {
  const t = useT();
  const collections = useCollections();
  const [confirming, setConfirming] = createSignal(false);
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
      <AlertDialog open={confirming()} onOpenChange={setConfirming}>
        <AlertDialogTrigger
          render={(trigger) => (
            <Button {...trigger} variant="ghost" class="text-destructive" />
          )}
        >
          <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
          {t("SETTINGS.CLEAR")}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("SETTINGS.CLEAR_CONFIRM")}</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("COMMON.CANCEL")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                collections.clear();
                setConfirming(false);
              }}
            >
              {t("SETTINGS.CLEAR")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsSection>
  );
}
