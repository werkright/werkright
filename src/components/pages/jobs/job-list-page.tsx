import { For, Show, createEffect, createMemo, isPending } from "solid-js";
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
import { getJobFacets, getJobs } from "@/lib/api/queries";
import {
  searchKeyOf,
  useCollections,
} from "@/components/provider/state/collections-provider";
import { canonicalQuery } from "@/lib/utils/search";
import type { JobKind } from "@/openapi";

/** Preload of a list route, the same arguments the page reads. */
export function preloadJobs(
  kind: JobKind,
  path: "/jobs" | "/freelance",
  search: string,
) {
  const s = readSearch(searches[path], search);
  void getJobs(kind, s);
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
  const result = createMemo(() => getJobs(props.kind, search()));
  const facets = createMemo(() => getJobFacets(props.kind, search()));
  const loading = () => isPending(() => result());
  const collections = useCollections();
  const query = () => canonicalQuery(location.search);
  // Opening a saved search counts its new jobs from now on.
  createEffect(
    () => searchKeyOf(props.path, query()),
    (key) => {
      if (collections.isSearchSaved(key)) collections.markSeen(key);
    },
  );
  const link = (over: Partial<RouteSearch<"/jobs">>) => {
    const next = { ...search(), ...over };
    return href(props.path, undefined, {
      q: next.q || undefined,
      field: next.field || undefined,
      country: next.country || undefined,
      region: next.region || undefined,
      contract: next.contract || undefined,
      time: next.time || undefined,
      level: next.level || undefined,
      workplace: next.workplace || undefined,
      posted: next.posted || undefined,
      pay: next.pay || undefined,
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
        search={search()}
        total={result().total}
        capped={result().capped}
        facets={facets}
        link={(over) => link({ ...over, page: 1 })}
        path={props.path}
        query={query()}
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
