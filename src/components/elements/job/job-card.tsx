import { Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import type { Job } from "@/openapi";
import { ago, isNew, sourceName } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import { CompanyTile } from "./company-tile";
import { AppliedButton, SaveButton } from "./job-actions";
import { JobCardMenu } from "./job-card-menu";
import { JobFacts } from "./job-facts";
import { SalaryTile } from "./salary-tile";
import { jobParam, jobPath } from "@/lib/utils/slug";
import { titles } from "@/lib/utils/translation";

/** Jobright's job card, logo, badges, title and facts on the left, actions below, the dark pay tile on the right. */
export default function JobCard(props: { job: Job }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const when = () => props.job.posted_at ?? props.job.first_seen;
  return (
    <Card
      role="article"
      variant="flat"
      class="relative gap-0 py-0 hover:bg-card/30 sm:min-h-58 sm:pr-46"
    >
      <div class="flex min-w-0 flex-1 flex-col px-4 pt-4 sm:pr-0">
        <div class="flex gap-4">
          <CompanyTile job={props.job} size="lg" />
          <div class="min-w-0 flex-1">
            <div class="flex items-start gap-1">
              <div class="flex flex-1 flex-wrap gap-1">
                <Badge variant="brand" size="tag">
                  {ago(when(), locale())}
                </Badge>
                <Show when={isNew(when())}>
                  <Badge variant="info" size="tag">
                    {t("JOB.NEW")}
                  </Badge>
                </Show>
              </div>
              <div class="relative z-10 flex">
                <JobCardMenu job={props.job} />
              </div>
            </div>
            <a
              href={href(jobPath(props.job), { id: jobParam(props.job) })}
              class="mt-1.5 block truncate text-xl/6 font-semibold after:absolute after:inset-0 after:content-['']"
            >
              {titles(props.job, locale()).shown}
            </a>
            <Show when={titles(props.job, locale()).original}>
              {(original) => (
                <div
                  lang="de"
                  class="mt-0.5 truncate text-xs text-muted-foreground"
                >
                  {original()}
                </div>
              )}
            </Show>
            <div class="mt-1 truncate text-[13px]/4">
              {props.job.company ?? sourceName(props.job.source)}
              <span class="text-muted-foreground">
                {" / "}
                {t("JOB.VIA", { source: sourceName(props.job.source) })}
                <Show when={props.job.also_on.length}>
                  {(n) => (
                    <>
                      {", "}
                      {t("JOB.MORE_SOURCES", { n: n() })}
                    </>
                  )}
                </Show>
              </span>
            </div>
          </div>
        </div>
        <div class="mt-7 pb-3">
          <JobFacts job={props.job} columns={3} />
        </div>
        <div class="relative z-10 mt-auto flex h-16 items-center justify-end gap-3 border-t border-foreground/4">
          <SaveButton job={props.job} />
          <AppliedButton job={props.job} />
          <a
            href={props.job.url}
            target="_blank"
            rel="noopener"
            class={cn(buttonVariants({ variant: "brand", size: "cta" }))}
          >
            {t("JOB.APPLY")}
          </a>
        </div>
      </div>
      <div class="pointer-events-none p-1 sm:absolute sm:inset-y-1 sm:right-1 sm:w-41 sm:p-0">
        <SalaryTile job={props.job} />
      </div>
    </Card>
  );
}
