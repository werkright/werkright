import { For, Show } from "solid-js";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { COLLECTIONS_NAV } from "@/lib/config/constants";
import { isOverdue } from "@/lib/utils/applications";
import { SideCard } from "@/components/elements/feedback/side-card";
import { useCollections } from "@/components/provider/state/collections-provider";

/** Jobright's mint checklist card in the right column, ours lists what you saved and tracked. */
export default function ActivityCard() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const counts: Record<string, () => number> = {
    "/saved": collections.counts.saved,
    "/applications": collections.counts.applications,
  };
  const overdue = () =>
    Object.values(collections.store.applications).filter(isOverdue).length;
  return (
    <SideCard
      icon="icon-[lucide--chart-no-axes-column]"
      title={t("SIDE.ACTIVITY")}
    >
      <For each={COLLECTIONS_NAV}>
        {(item) => (
          <a
            href={href(item.path)}
            class="flex h-8 items-center gap-2 text-[13px] hover:underline"
          >
            <span class={[item.icon, "size-4"]} aria-hidden="true" />
            <span class="flex-1">{t(item.key)}</span>
            <span class="font-semibold tabular-nums">
              {counts[item.path]?.()}
            </span>
          </a>
        )}
      </For>
      <Show when={overdue()}>
        {(n) => (
          <a
            href={href("/applications")}
            class="flex h-8 items-center gap-2 text-[13px] hover:underline"
          >
            <span class="icon-[lucide--bell] size-4" aria-hidden="true" />
            <span class="flex-1">{t("APPLICATIONS.OVERDUE")}</span>
            <span class="rounded-md bg-info/10 px-1.5 font-semibold tabular-nums">
              {n()}
            </span>
          </a>
        )}
      </Show>
      <p class="mt-1 border-t pt-2 text-[11px] leading-4 text-muted-foreground">
        {collections.me() ? t("SIDE.SYNCED_NOTE") : t("SIDE.LOCAL_NOTE")}
      </p>
    </SideCard>
  );
}
