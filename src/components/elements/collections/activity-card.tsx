import { SideCard } from "@/components/elements/feedback/side-card";
import { useCollections } from "@/components/provider/state/collections-provider";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { COLLECTIONS_NAV } from "@/lib/config/constants";
import { isOverdue } from "@/lib/utils/applications";
import { For, Show } from "solid-js";

/** Jobright's mint checklist card in the right column, ours lists what you saved and tracked. */
export default function ActivityCard() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const overdue = () =>
    Object.values(collections.store.applications).filter(isOverdue).length;
  return (
    <Show
      when={
        overdue() ||
        COLLECTIONS_NAV.some((item) => collections.count(item.path))
      }
    >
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
                {collections.count(item.path)}
              </span>
            </a>
          )}
        </For>
        <Show when={overdue()}>
          {(n) => (
            <a
              href={href("/applications", undefined, { status: "due" })}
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
        <p class="mt-1 border-t pt-2 text-[11px]/4 text-muted-foreground">
          {collections.me() ? t("SIDE.SYNCED_NOTE") : t("SIDE.LOCAL_NOTE")}
        </p>
      </SideCard>
    </Show>
  );
}
