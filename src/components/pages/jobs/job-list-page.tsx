import { For, Show, createEffect, createMemo, isPending } from "solid-js";
import ActivityCard from "@/components/elements/collections/activity-card";
import { UserRow } from "@/components/elements/account/user-row";
import JobCard from "@/components/elements/job/job-card";
import { AppPage } from "@/components/layout/app/app-page";
import { JobFilters } from "@/components/pages/jobs/job-filters";
import { JobPager } from "@/components/pages/jobs/job-pager";
import { useLocation } from "@solidjs/router";
import { localeOf, useLocale, useT } from "@/i18n";
import { useRateNote } from "@/hooks/jobs/use-stated-pay";
import { setLastList } from "@/hooks/jobs/use-back-to-list";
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
  location: { pathname: string; search: string },
) {
  const s = readSearch(searches[path], location.search);
  void getJobs(kind, s, localeOf(location.pathname));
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
  const locale = useLocale();
  const result = createMemo(() => getJobs(props.kind, search(), locale()));
  const rateNote = useRateNote(() => result().rate_date);
  const facets = createMemo(() => getJobFacets(props.kind, search()));
  const loading = () => isPending(() => result());
  const collections = useCollections();
  const query = () => canonicalQuery(location.search);
  createEffect(
    () => location.pathname + location.search,
    (list) => {
      setLastList(list);
    },
  );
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
      ...next,
      page: next.page > 1 ? next.page : undefined,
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
        loading={loading()}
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
        <Show when={result().jobs.some((job) => job.pay_converted)}>
          <p class="text-xs text-muted-foreground">{rateNote()}</p>
        </Show>
      </Show>
      <JobPager
        page={search().page}
        total={result().total}
        link={(n) => link({ page: n })}
      />
    </AppPage>
  );
}
