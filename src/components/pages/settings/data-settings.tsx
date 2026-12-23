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
import { SettingsRow } from "./settings-row";

export function DataSettings() {
  const t = useT();
  const collections = useCollections();
  const [confirming, setConfirming] = createSignal(false);
  const empty = () =>
    !collections.counts.saved() &&
    !collections.counts.applications() &&
    !collections.counts.searches();
  return (
    <SettingsRow
      title={t("SETTINGS.DATA_ROW")}
      text={t(
        collections.me() ? "SETTINGS.DATA_TEXT_ACCOUNT" : "SETTINGS.DATA_TEXT",
        {
          saved: collections.counts.saved(),
          applications: collections.counts.applications(),
          searches: collections.counts.searches(),
        },
      )}
    >
      <Button
        variant="chip"
        size="chip"
        disabled={empty()}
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
          disabled={empty()}
          render={(trigger) => (
            <Button {...trigger} variant="destructive" size="chip" />
          )}
        >
          <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
          {t("SETTINGS.CLEAR")}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(
                collections.me()
                  ? "SETTINGS.CLEAR_CONFIRM_ACCOUNT"
                  : "SETTINGS.CLEAR_CONFIRM",
              )}
            </AlertDialogTitle>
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
    </SettingsRow>
  );
}
