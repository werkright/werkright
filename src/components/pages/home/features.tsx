import { env } from "virtual:solid-env/client";
import { For, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { STATUS_LABELS } from "@/lib/config/constants";
import type { ApplicationStatus } from "@/openapi/model";
import { money } from "@/lib/utils/format";
import type { Page, Salaries } from "@/openapi/model";
import { CompanyTile } from "@/components/elements/job/company-tile";
import JobCard from "@/components/elements/job/job-card";
import SalaryRange from "@/components/elements/salary/salary-range";
import { FeatureRow } from "./feature-row";

/** The four feature rows, each mockup built from live data. */
export function Features(props: { jobs: Page; pay: Salaries }) {
  const t = useT();
  const locale = useLocale();
  return (
    <>
      <FeatureRow
        title="HOME.F1_TITLE"
        text="HOME.F1_TEXT"
        cta="HOME.F1_CTA"
        to={{ path: "/jobs" }}
      >
        <div class="flex w-[86%] [zoom:0.7] flex-col gap-3" inert>
          <For each={props.jobs.jobs.slice(3, 5)}>
            {(job) => <JobCard job={job} />}
          </For>
        </div>
      </FeatureRow>

      <FeatureRow
        title="HOME.F2_TITLE"
        text="HOME.F2_TEXT"
        cta="HOME.F2_CTA"
        to={{ path: "/salaries" }}
      >
        <Show when={props.pay.count >= 5 && props.pay.median != null}>
          <div class="w-[84%] rounded-2xl bg-card p-6 shadow-sm">
            <SalaryRange
              p10={props.pay.p10 ?? 0}
              p25={props.pay.p25 ?? 0}
              median={props.pay.median ?? 0}
              p75={props.pay.p75 ?? 0}
              p90={props.pay.p90 ?? 0}
              count={props.pay.count}
              format={(amount) => money(amount, props.pay.currency, locale())}
            />
          </div>
        </Show>
      </FeatureRow>

      <FeatureRow
        title="HOME.F3_TITLE"
        text="HOME.F3_TEXT"
        cta="HOME.F3_CTA"
        to={{ path: "/applications" }}
      >
        <div class="flex w-[80%] flex-col gap-2">
          <For
            each={props.jobs.jobs
              .slice(5, 8)
              .map((job, i): [typeof job, ApplicationStatus] => [
                job,
                (["interviewing", "applied", "offer"] as const)[i] ?? "applied",
              ])}
          >
            {([job, status]) => (
              <div class="flex items-center gap-3 rounded-xl bg-card p-3 shadow-sm">
                <CompanyTile job={job} size="sm" />
                <div class="min-w-0 flex-1">
                  <div class="truncate text-sm font-semibold">{job.title}</div>
                  <div class="truncate text-xs text-muted-foreground">
                    {job.company}
                  </div>
                </div>
                <span class="rounded-md bg-brand/20 px-2 py-1 text-xs font-medium">
                  {t(STATUS_LABELS[status])}
                </span>
              </div>
            )}
          </For>
        </div>
      </FeatureRow>

      <FeatureRow
        title="HOME.F4_TITLE"
        text="HOME.F4_TEXT"
        cta="HOME.F4_CTA"
        to={{ url: env.VITE_GITHUB_URL }}
      >
        <div class="flex w-[70%] flex-col items-center gap-5 rounded-2xl bg-card p-8 text-center shadow-sm">
          <div class="flex items-center gap-4">
            <span
              class="icon-[flag--eu-4x3] h-12 w-16 rounded-md"
              aria-hidden="true"
            />
            <span class="icon-[lucide--github] size-12" aria-hidden="true" />
          </div>
          <div class="font-mono text-sm">
            AGPL-3.0 · {env.VITE_GITHUB_URL.replace(/^https?:\/\//, "")}
          </div>
        </div>
      </FeatureRow>
    </>
  );
}
