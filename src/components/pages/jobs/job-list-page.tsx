import { For, Show, createMemo, isPending } from "solid-js";
import ActivityCard from "@/components/elements/collections/activity-card";
import { UserRow } from "@/components/elements/account/user-row";
import JobCard from "@/components/elements/job/job-card";
import { AppPage } from "@/components/layout/app/app-page";
import { JobFilters } from "@/components/pages/jobs/job-filters";
import { JobPager } from "@/components/pages/jobs/job-pager";
import { useLocation } from "@solidjs/router";
import { useT } from "@/i18n";
import {
  readSearch,
  searches,
  useHref,
  type RouteSearch,
} from "@/i18n/routing";
import { getJobs } from "@/lib/api/queries";
import type { JobKind } from "@/openapi";

/** Preload of a list route, the same arguments the page reads. */
export function preloadJobs(
  kind: JobKind,
  path: "/jobs" | "/freelance",
  search: string,
) {
  const s = readSearch(searches[path], search);
  void getJobs(kind, s.q, s.country, s.contract, s.page);
}

/** Jobright's recommended jobs, chip row, cards, and the right column, for one listing category. */
export function JobListPage(props: {
  kind: JobKind;
  path: "/jobs" | "/freelance";
}) {
  const t = useT();
  const href = useHref();
  const location = useLocation();
  const search = () => readSearch(searches[props.path], location.search);
  const result = createMemo(() =>
    getJobs(
      props.kind,
      search().q,
      search().country,
      search().contract,
      search().page,
    ),
  );
  const loading = () => isPending(() => result());
  const link = (over: Partial<RouteSearch<"/jobs">>) => {
    const next = { ...search(), ...over };
    return href(props.path, undefined, {
      q: next.q || undefined,
      country: next.country || undefined,
      contract: next.contract || undefined,
      page: next.page === 1 ? undefined : next.page,
    });
  };
  return (
    <AppPage
      aside={
        <>
          <UserRow />
          <ActivityCard />
        </>
      }
    >
      <JobFilters
        kind={props.kind}
        q={search().q}
        country={search().country}
        contract={search().contract}
        total={result().total}
        link={(over) => link({ ...over, page: 1 })}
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
            loading() && "opacity-50 delay-150",
          ]}
        >
          <For each={result().jobs}>{(job) => <JobCard job={job} />}</For>
        </div>
      </Show>
      <JobPager
        page={search().page}
        total={result().total}
        link={(n) => link({ page: n })}
      />
    </AppPage>
  );
}
