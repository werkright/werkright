import { For, Show } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { LEGAL_NAV, SETTINGS_TABS } from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";

/** Jobright's 255px settings nav, the panes on top, legal links and sign out at the bottom. */
export function SettingsNav() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  return (
    <div class="flex shrink-0 flex-col justify-between gap-6 bg-card p-4 md:w-64">
      <TabsList size="nav">
        <For each={SETTINGS_TABS}>
          {(tab) => (
            <TabsTrigger value={tab.value}>
              <span class={[tab.icon, "size-4"]} aria-hidden="true" />
              {t(tab.key)}
            </TabsTrigger>
          )}
        </For>
      </TabsList>
      <div class="flex flex-col gap-1">
        <For each={LEGAL_NAV}>
          {(item) => (
            <a
              href={href(item.path)}
              class={cn(buttonVariants({ variant: "nav", size: "row-lg" }))}
            >
              <span class={[item.icon, "size-4"]} aria-hidden="true" />
              {t(item.key)}
            </a>
          )}
        </For>
        <Show when={collections.me()}>
          <Button
            variant="nav"
            size="row-lg"
            onClick={() => void collections.signOut()}
          >
            <span class="icon-[lucide--log-out] size-4" aria-hidden="true" />
            {t("TOP.SIGN_OUT")}
          </Button>
        </Show>
      </div>
    </div>
  );
}
