import { For, Show } from "solid-js";
import JobCard from "@/components/elements/job/job-card";
import { EmptyState } from "@/components/elements/feedback/empty-state";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import type { SavedJob } from "@/openapi/model";

export function SavedList(props: { jobs: SavedJob[] }) {
  const t = useT();
  const href = useHref();
  return (
    <Show
      when={props.jobs.length}
      fallback={
        <EmptyState
          icon="icon-[lucide--heart]"
          title={t("SAVED.EMPTY_TITLE")}
          text={t("SAVED.EMPTY_TEXT")}
          action={{ href: href("/jobs"), label: t("SAVED.BROWSE") }}
        />
      }
    >
      <div class="flex flex-col gap-3">
        <For each={props.jobs}>{(entry) => <JobCard job={entry.job} />}</For>
      </div>
    </Show>
  );
}
