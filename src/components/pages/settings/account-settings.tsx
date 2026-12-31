import { Show } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { useSigninHref } from "@/hooks/ui/use-signin-href";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils/cn";
import { AgentSettings } from "./agent-settings";
import { DeleteAccount } from "./delete-account";
import { SettingsRow } from "./settings-row";

export function AccountSettings() {
  const t = useT();
  const signinHref = useSigninHref();
  const collections = useCollections();
  const title = () => {
    const name = collections.me()?.name ?? collections.me()?.email;
    return name ? t("SIGNIN.SIGNED_IN", { name }) : t("SIGNIN.SIGNED_IN_PLAIN");
  };
  return (
    <Show
      when={collections.me()}
      fallback={
        <SettingsRow
          title={t("SETTINGS.SIGNED_OUT")}
          text={t("SETTINGS.SIGNED_OUT_TEXT")}
        >
          <a href={signinHref()} class={cn(buttonVariants({ size: "cta" }))}>
            {t("TOP.SIGN_IN")}
          </a>
        </SettingsRow>
      }
    >
      {(me) => (
        <>
          <SettingsRow
            title={title()}
            text={me().email ?? t("SIDE.SYNCED_NOTE")}
          >
            <Button
              variant="chip"
              size="chip"
              onClick={() => void collections.signOut()}
            >
              <span class="icon-[lucide--log-out] size-4" aria-hidden="true" />
              {t("TOP.SIGN_OUT")}
            </Button>
          </SettingsRow>
          <AgentSettings />
          <DeleteAccount />
        </>
      )}
    </Show>
  );
}
