import { Card } from "@/components/ui/card";
import { For } from "solid-js";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { useCollections } from "@/components/provider/state/collections-provider";

/** Right column card, where Jobright shows the user row and its coaching checklist. */
export default function ActivityCard() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const rows = [
    {
      icon: "icon-[lucide--heart]",
      label: () => t("NAV.SAVED"),
      count: collections.counts.saved,
      href: href("/saved"),
    },
    {
      icon: "icon-[lucide--list-checks]",
      label: () => t("NAV.APPLICATIONS"),
      count: collections.counts.applications,
      href: href("/applications"),
    },
  ];
  return (
    <Card as="section" class="overflow-hidden">
      <h2 class="bg-brand/15 px-4 py-3 text-sm font-semibold">
        {t("SIDE.ACTIVITY")}
      </h2>
      <div class="flex flex-col p-2">
        <For each={rows}>
          {(row) => (
            <a
              href={row.href}
              class="flex h-10 items-center gap-2 rounded-lg px-2 text-sm hover:bg-muted"
            >
              <span class={[row.icon, "size-4"]} aria-hidden="true" />
              <span class="flex-1">{row.label()}</span>
              <span class="font-semibold tabular-nums">{row.count()}</span>
            </a>
          )}
        </For>
      </div>
      <p class="border-t px-4 py-3 text-xs text-muted-foreground">
        {collections.me() ? t("SIDE.SYNCED_NOTE") : t("SIDE.LOCAL_NOTE")}
      </p>
    </Card>
  );
}
