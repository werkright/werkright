import { useSearchParams, type RouteDefinition } from "@solidjs/router";
import { For, Show, createMemo } from "solid-js";
import ActivityCard from "../../components/elements/collections/activity-card";
import JobCard from "../../components/elements/job/job-card";
import { CountryFilter } from "../../components/pages/jobs/country-filter";
import { JobPager } from "../../components/pages/jobs/job-pager";
import { JobSearch } from "../../components/pages/jobs/job-search";
import { useLocale, useT } from "../../i18n";
import { useHref } from "../../i18n/routing";
import { getJobs } from "../../lib/api/queries";

type Search = { q: string; country: string; page: string };

export const route = {
  preload: ({ location }) => {
    const p = new URLSearchParams(location.search);
    void getJobs(
      p.get("q") ?? "",
      p.get("country") ?? "",
      Number(p.get("page") ?? 1) || 1,
    );
  },
} satisfies RouteDefinition;

export default function Jobs() {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const [params] = useSearchParams<Search>();
  const page = () => Number(params.page ?? 1) || 1;
  const result = createMemo(() =>
    getJobs(params.q ?? "", params.country ?? "", page()),
  );
  const link = (over: Partial<Search>) => {
    const next = {
      q: params.q,
      country: params.country,
      page: String(page()),
      ...over,
    };
    return href("/jobs", undefined, {
      ...next,
      page: next.page === "1" ? undefined : next.page,
    });
  };
  return (
    <div class="mx-auto flex max-w-7xl gap-4">
      <div class="flex min-w-0 flex-1 flex-col gap-3">
        <JobSearch q={params.q ?? ""} country={params.country ?? ""} />
        <div class="flex flex-wrap items-center gap-1">
          <CountryFilter
            country={params.country ?? ""}
            link={(country) => link({ country, page: "1" })}
          />
          <span class="ml-auto text-sm text-muted-foreground">
            {t("JOBS.COUNT", { n: result().total.toLocaleString(locale()) })}
          </span>
        </div>
        <Show
          when={result().jobs.length}
          fallback={
            <p class="py-16 text-center text-muted-foreground">
              {t("JOBS.EMPTY")}
            </p>
          }
        >
          <For each={result().jobs}>{(job) => <JobCard job={job} />}</For>
        </Show>
        <JobPager
          page={page()}
          total={result().total}
          link={(n) => link({ page: String(n) })}
        />
      </div>
      <aside class="hidden w-80 shrink-0 xl:block">
        <div class="sticky top-24 flex flex-col gap-4">
          <ActivityCard />
        </div>
      </aside>
    </div>
  );
}
