import { Card } from "@/components/ui/card";
import { For } from "solid-js";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { COLLECTIONS_NAV } from "@/lib/config/constants";
import { useCollections } from "@/components/provider/state/collections-provider";

/** Right column card, where Jobright shows the user row and its coaching checklist. */
export default function ActivityCard() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const counts: Record<string, () => number> = {
    "/saved": collections.counts.saved,
    "/applications": collections.counts.applications,
  };
  return (
    <Card as="section" class="overflow-hidden">
      <h2 class="bg-brand/15 px-4 py-3 text-sm font-semibold">
        {t("SIDE.ACTIVITY")}
      </h2>
      <div class="flex flex-col p-2">
        <For each={COLLECTIONS_NAV}>
          {(item) => (
            <a
              href={href(item.path)}
              class="flex h-10 items-center gap-2 rounded-lg px-2 text-sm hover:bg-muted"
            >
              <span class={[item.icon, "size-4"]} aria-hidden="true" />
              <span class="flex-1">{t(item.key)}</span>
              <span class="font-semibold tabular-nums">
                {counts[item.path]?.()}
              </span>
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
