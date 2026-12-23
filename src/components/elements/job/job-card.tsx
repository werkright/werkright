import { Show } from "solid-js";
import { useLocale, usePlural, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import type { Job } from "@/openapi";
import { ago, formatDay, sourceName } from "@/lib/utils/format";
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
  const plural = usePlural();
  const locale = useLocale();
  const href = useHref();
  const when = () => props.job.posted_at ?? props.job.first_seen;
  return (
    <Card
      role="article"
      variant="flat"
      aria-labelledby={`job-${props.job.id}`}
      class="relative isolate gap-0 py-0 hover:bg-card/30 sm:min-h-58 sm:flex-row"
    >
      <div class="flex min-w-0 flex-1 flex-col px-4 pt-4">
        <div class="flex gap-4">
          <CompanyTile job={props.job} size="lg" />
          <div class="min-w-0 flex-1">
            <div class="flex items-start gap-1">
              <Show
                when={props.job.closed_at}
                fallback={
                  // Above the card's link so a mouse gets the date, touches go through to the link.
                  <Badge
                    variant="brand"
                    size="tag"
                    class="relative z-10 pointer-coarse:pointer-events-none"
                    title={t(props.job.posted_at ? "JOB.POSTED" : "JOB.FOUND", {
                      when: formatDay(when(), locale()),
                    })}
                  >
                    {ago(when(), locale())}
                  </Badge>
                }
              >
                {(closed) => (
                  <Badge
                    variant="destructive"
                    size="tag"
                    class="h-auto min-h-5.5 min-w-0 shrink whitespace-normal"
                  >
                    {t("DETAIL.CLOSED_SINCE", {
                      date: formatDay(closed(), locale()),
                    })}
                  </Badge>
                )}
              </Show>
              <div class="relative z-10 ml-auto flex shrink-0">
                <JobCardMenu job={props.job} />
              </div>
            </div>
            <h2 class="mt-1.5">
              <a
                id={`job-${props.job.id}`}
                href={href(jobPath(props.job), { id: jobParam(props.job) })}
                class="block truncate text-xl/6 font-semibold after:absolute after:inset-0 after:content-['']"
              >
                {titles(props.job, locale()).shown}
              </a>
            </h2>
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
              {props.job.company}
              <span class="text-muted-foreground">
                {props.job.company ? " / " : ""}
                {t("JOB.VIA", { source: sourceName(props.job.source, t) })}
                <Show when={props.job.also_on.length}>
                  {(n) => (
                    <>
                      {", "}
                      {plural("JOB.MORE_SOURCES", n())}
                    </>
                  )}
                </Show>
              </span>
            </div>
          </div>
        </div>
        <div class="mt-7 pb-3">
          <JobFacts job={props.job} />
        </div>
        <div class="relative z-10 mt-auto flex h-16 items-center justify-end gap-3 border-t border-foreground/4">
          <SaveButton job={props.job} />
          <AppliedButton job={props.job} />
          <a
            href={props.job.url}
            target="_blank"
            rel="noopener"
            class={cn(
              buttonVariants({
                variant: props.job.closed_at ? "outline" : "brand",
                size: "cta",
              }),
            )}
          >
            {t("JOB.APPLY")}
          </a>
        </div>
      </div>
      <div class="pointer-events-none p-1 sm:w-42 sm:shrink-0 sm:pl-0">
        <SalaryTile job={props.job} />
      </div>
    </Card>
  );
}
