import { Show } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { cn } from "@/lib/utils/cn";
import { AgentSettings } from "./agent-settings";
import { SettingsRow } from "./settings-row";

export function AccountSettings() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  return (
    <Show
      when={collections.me()}
      fallback={
        <SettingsRow
          title={t("SETTINGS.SIGNED_OUT")}
          text={t("SETTINGS.SIGNED_OUT_TEXT")}
        >
          <a
            href={href("/signin", undefined, { return_to: href("/settings") })}
            class={cn(buttonVariants({ size: "cta" }))}
          >
            {t("TOP.SIGN_IN")}
          </a>
        </SettingsRow>
      }
    >
      {(me) => (
        <>
          <SettingsRow
            title={t("SIGNIN.SIGNED_IN", {
              name: me().name ?? me().email ?? "",
            })}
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
        </>
      )}
    </Show>
  );
}
