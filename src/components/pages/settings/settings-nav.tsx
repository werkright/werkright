import { For } from "solid-js";
import { buttonVariants } from "@/components/ui/button";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { LEGAL_NAV, SETTINGS_TABS } from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";

/** Jobright's 255px settings nav. On phones the panes are one row and the legal links follow the chosen pane, on wider screens the sidebar has them. */
export function SettingsNav() {
  const t = useT();
  const href = useHref();
  return (
    <div class="shrink-0 bg-card p-4 max-md:contents md:w-64">
      <TabsList
        size="nav"
        class="max-md:justify-start max-md:rounded-none max-md:bg-card max-md:p-4 max-md:group-data-horizontal/tabs:h-auto max-md:group-data-vertical/tabs:flex-row"
      >
        <For each={SETTINGS_TABS}>
          {(tab) => (
            <TabsTrigger
              value={tab.value}
              class="max-md:group-data-vertical/tabs:w-auto"
            >
              <span
                class={[tab.icon, "size-4 max-md:hidden"]}
                aria-hidden="true"
              />
              {t(tab.key)}
            </TabsTrigger>
          )}
        </For>
      </TabsList>
      <div class="order-last flex flex-col gap-1 bg-card p-4 md:hidden">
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
      </div>
    </div>
  );
}
