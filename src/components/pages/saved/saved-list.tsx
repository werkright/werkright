import { For, Show } from "solid-js";
import JobCard from "@/components/elements/job/job-card";
import { EmptyState } from "@/components/elements/feedback/empty-state";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { useSignInLink } from "@/hooks/ui/use-sign-in-link";
import type { SavedJob } from "@/openapi";

export function SavedList(props: {
  jobs: SavedJob[];
  /** The list is empty because all saved jobs are applied to. */
  applied?: boolean;
}) {
  const t = useT();
  const href = useHref();
  const signInLink = useSignInLink();
  return (
    <Show
      when={props.jobs.length}
      fallback={
        <EmptyState
          icon="icon-[lucide--heart]"
          title={t(props.applied ? "SAVED.ALL_APPLIED" : "SAVED.EMPTY_TITLE")}
          text={t(
            props.applied ? "SAVED.ALL_APPLIED_TEXT" : "SAVED.EMPTY_TEXT",
          )}
          action={{ href: href("/jobs"), label: t("SAVED.BROWSE") }}
          more={props.applied ? undefined : signInLink()}
        />
      }
    >
      <div class="flex flex-col gap-3">
        <For each={props.jobs}>{(entry) => <JobCard job={entry.job} />}</For>
        <Show when={signInLink()}>
          <p class="text-center text-[13px] text-muted-foreground">
            {t("SIDE.LOCAL_NOTE")}
          </p>
        </Show>
      </div>
    </Show>
  );
}
