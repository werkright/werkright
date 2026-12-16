import { For, Show, createMemo, isPending } from "solid-js";
import ActivityCard from "@/components/elements/collections/activity-card";
import { UserRow } from "@/components/elements/account/user-row";
import JobCard from "@/components/elements/job/job-card";
import { AppAside, AppMain, AppPage } from "@/components/layout/app/app-page";
import { JobFilters } from "@/components/pages/jobs/job-filters";
import { JobPager } from "@/components/pages/jobs/job-pager";
import { useSearch } from "@/hooks/ui/use-search";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { getJobs } from "@/lib/api/queries";
import type { JobKind } from "@/openapi/model";

type Search = { q: string; country: string; page: string };

/** Preload of a list route, the same arguments the page reads. */
export function preloadJobs(kind: JobKind, search: string) {
  const p = new URLSearchParams(search);
  void getJobs(
    kind,
    p.get("q") ?? "",
    p.get("country") ?? "",
    Number(p.get("page") ?? 1) || 1,
  );
}

/** Jobright's recommended jobs, chip row, cards, and the right column, for one listing category. */
export function JobListPage(props: {
  kind: JobKind;
  path: "/jobs" | "/freelance";
}) {
  const t = useT();
  const href = useHref();
  const search = useSearch();
  const page = () => Number(search("page") || 1) || 1;
  const result = createMemo(() =>
    getJobs(props.kind, search("q"), search("country"), page()),
  );
  const loading = () => isPending(() => result());
  const link = (over: Partial<Search>) => {
    const next = {
      q: search("q"),
      country: search("country"),
      page: String(page()),
      ...over,
    };
    return href(props.path, undefined, {
      q: next.q || undefined,
      country: next.country || undefined,
      page: next.page === "1" ? undefined : next.page,
    });
  };
  return (
    <AppPage>
      <AppMain>
        <JobFilters
          kind={props.kind}
          q={search("q")}
          country={search("country")}
          total={result().total}
          link={(over) => link({ ...over, page: "1" })}
        />
        <Show
          when={result().jobs.length}
          fallback={
            <p class="py-16 text-center text-muted-foreground">
              {t("JOBS.EMPTY")}
            </p>
          }
        >
          <div
            aria-busy={loading() ? "true" : undefined}
            class={[
              "flex flex-col gap-3 transition-opacity",
              loading() && "opacity-50",
            ]}
          >
            <For each={result().jobs}>{(job) => <JobCard job={job} />}</For>
          </div>
        </Show>
        <JobPager
          page={page()}
          total={result().total}
          link={(n) => link({ page: String(n) })}
        />
      </AppMain>
      <AppAside>
        <UserRow />
        <ActivityCard />
      </AppAside>
    </AppPage>
  );
}
