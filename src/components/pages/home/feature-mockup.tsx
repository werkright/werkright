import { env } from "virtual:solid-env/client";
import { For, Match, Show, Switch } from "solid-js";
import { useLocale, useT } from "@/i18n";
import {
  LANDING_TRACKER_STATUSES,
  STATUS_LABELS,
} from "@/lib/config/constants";
import { money } from "@/lib/utils/format";
import type { Page, Salaries } from "@/openapi/model";
import { CompanyTile } from "@/components/elements/job/company-tile";
import JobCard from "@/components/elements/job/job-card";
import SalaryRange from "@/components/elements/salary/salary-range";

/** What sits in the mint panel of each feature step, built from live data where Jobright shows a picture. */
export function FeatureMockup(props: {
  id: "jobs" | "salaries" | "tracker" | "open";
  jobs: Page;
  pay: Salaries;
}) {
  const t = useT();
  const locale = useLocale();
  return (
    <div class="grid size-full place-items-center" inert>
      <Switch>
        <Match when={props.id === "jobs"}>
          <div class="flex w-[86%] [zoom:0.45] flex-col gap-3 lg:[zoom:0.7]">
            <For each={props.jobs.jobs.slice(3, 5)}>
              {(job) => <JobCard job={job} />}
            </For>
          </div>
        </Match>
        <Match when={props.id === "salaries"}>
          <div class="w-[84%] rounded-2xl bg-card p-4 shadow-sm lg:p-6">
            <Show
              when={props.pay.count >= 5 && props.pay.median != null}
              fallback={<SalarySkeleton />}
            >
              <SalaryRange
                p10={props.pay.p10 ?? 0}
                p25={props.pay.p25 ?? 0}
                median={props.pay.median ?? 0}
                p75={props.pay.p75 ?? 0}
                p90={props.pay.p90 ?? 0}
                count={props.pay.count}
                format={(amount) => money(amount, props.pay.currency, locale())}
              />
            </Show>
          </div>
        </Match>
        <Match when={props.id === "tracker"}>
          <div class="flex w-[80%] flex-col gap-2">
            <For each={props.jobs.jobs.slice(5, 8)}>
              {(job, i) => (
                <div class="flex items-center gap-3 rounded-xl bg-card p-3 shadow-sm">
                  <CompanyTile job={job} size="sm" />
                  <div class="min-w-0 flex-1">
                    <div class="truncate text-sm font-semibold">
                      {job.title}
                    </div>
                    <div class="truncate text-xs text-muted-foreground">
                      {job.company}
                    </div>
                  </div>
                  <span class="rounded-md bg-brand/20 px-2 py-1 text-xs font-medium">
                    {t(
                      STATUS_LABELS[LANDING_TRACKER_STATUSES[i()] ?? "applied"],
                    )}
                  </span>
                </div>
              )}
            </For>
          </div>
        </Match>
        <Match when={props.id === "open"}>
          <div class="flex w-[70%] flex-col items-center gap-5 rounded-2xl bg-card p-6 text-center shadow-sm lg:p-8">
            <div class="flex items-center gap-4">
              <span
                class="icon-[flag--eu-4x3] h-9 w-12 rounded-md lg:h-12 lg:w-16"
                aria-hidden="true"
              />
              <span
                class="icon-[lucide--github] size-9 lg:size-12"
                aria-hidden="true"
              />
            </div>
            <div class="font-mono text-xs lg:text-sm">
              {env.VITE_GITHUB_URL.replace(/^https?:\/\//, "")}
            </div>
          </div>
        </Match>
      </Switch>
    </div>
  );
}

/** Neutral bars in the shape of the salary range while too few postings state pay. */
function SalarySkeleton() {
  return (
    <div class="flex flex-col gap-6" aria-hidden="true">
      <div class="h-3 w-24 rounded bg-muted" />
      <div class="h-8 w-40 rounded bg-muted" />
      <div class="h-3 rounded-full bg-muted" />
      <div class="flex justify-between">
        <For each={[0, 1, 2]}>
          {() => <div class="h-4 w-16 rounded bg-muted" />}
        </For>
      </div>
    </div>
  );
}
