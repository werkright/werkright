import { createSignal } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { ConfirmAction } from "@/components/elements/feedback/confirm-action";
import { useT } from "@/i18n";
import { deleteAccount } from "@/lib/api/queries";
import { SettingsRow } from "./settings-row";

/** Deletes the account at once. A plan that renews itself has to be cancelled first. */
export function DeleteAccount() {
  const t = useT();
  const collections = useCollections();
  const [failed, setFailed] = createSignal<"plan" | "failed">();
  const remove = async () => {
    setFailed(undefined);
    const kept = await deleteAccount().catch(() => "failed" as const);
    if (kept) setFailed(kept);
    else await collections.signOut();
  };
  const error = () => {
    if (!failed()) return undefined;
    return t(
      failed() === "plan"
        ? "SETTINGS.DELETE_ACCOUNT_PLAN"
        : "SETTINGS.DELETE_ACCOUNT_FAILED",
    );
  };
  return (
    <SettingsRow
      title={t("SETTINGS.DELETE_ACCOUNT")}
      text={t("SETTINGS.DELETE_ACCOUNT_TEXT")}
      error={error()}
    >
      <ConfirmAction
        variant="destructive"
        size="chip"
        title={t("SETTINGS.DELETE_ACCOUNT_TITLE")}
        text={t("SETTINGS.DELETE_ACCOUNT_CONFIRM")}
        confirm={t("SETTINGS.DELETE_ACCOUNT")}
        onConfirm={() => void remove()}
      >
        <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
        {t("SETTINGS.DELETE_ACCOUNT")}
      </ConfirmAction>
    </SettingsRow>
  );
}
