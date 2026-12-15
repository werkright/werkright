import { For, Show } from "solid-js";
import ActivityCard from "../components/elements/collections/activity-card";
import JobCard from "../components/elements/job/job-card";
import { EmptyState } from "../components/elements/feedback/empty-state";
import { useT } from "../i18n";
import { useHref } from "../i18n/routing";
import { useCollections } from "../components/provider/state/collections-provider";

export default function Saved() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const saved = () =>
    Object.values(collections.store.saved).toSorted((a, b) =>
      b.savedAt.localeCompare(a.savedAt),
    );
  return (
    <div class="mx-auto flex max-w-7xl gap-4">
      <div class="flex min-w-0 flex-1 flex-col gap-3">
        <Show
          when={saved().length}
          fallback={
            <EmptyState
              icon="icon-[lucide--heart]"
              title={t("SAVED.EMPTY_TITLE")}
              text={t("SAVED.EMPTY_TEXT")}
              action={{ href: href("/jobs"), label: t("SAVED.BROWSE") }}
            />
          }
        >
          <For each={saved()}>{(entry) => <JobCard job={entry.job} />}</For>
        </Show>
      </div>
      <aside class="hidden w-80 shrink-0 xl:block">
        <div class="sticky top-20">
          <ActivityCard />
        </div>
      </aside>
    </div>
  );
}
