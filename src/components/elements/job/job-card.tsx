import { Card } from "@/components/ui/card";
import { Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import type { Job } from "@/openapi/model";
import { ago, isNew, sourceName } from "@/lib/utils/format";
import { AppliedButton, SaveButton } from "./job-actions";
import { CompanyTile } from "./company-tile";
import { SalaryTile } from "./salary-tile";
import { workplaceKey } from "@/lib/utils/job";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/** Jobright's card anatomy: facts and actions on the left, a dark tile on the right. */
export default function JobCard(props: { job: Job }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const place = () =>
    props.job.locations.filter(Boolean).slice(0, 2).join(" · ") ||
    t("JOB.LOCATION_UNKNOWN");
  const when = () => props.job.posted_at ?? props.job.first_seen;
  return (
    <Card role="article" class="relative gap-0 py-0 sm:min-h-58 sm:pr-45">
      <div class="flex min-w-0 flex-1 flex-col px-4 pt-4">
        <div class="flex gap-4">
          <CompanyTile job={props.job} size="lg" />
          <div class="min-w-0 flex-1">
            <div class="mb-1 flex flex-wrap gap-1">
              <Badge variant="brand">{ago(when(), locale())}</Badge>
              <Show when={isNew(props.job.posted_at ?? props.job.first_seen)}>
                <Badge variant="info">{t("JOB.NEW")}</Badge>
              </Show>
            </div>
            <a
              href={href("/jobs/:id", { id: props.job.id })}
              class="block truncate text-xl font-semibold after:absolute after:inset-0 after:content-['']"
            >
              {props.job.title}
            </a>
            <div class="truncate text-[13px]">
              {props.job.company}
              <span class="text-muted-foreground">
                {" "}
                / {t("JOB.VIA", { source: sourceName(props.job.source) })}
              </span>
            </div>
          </div>
        </div>
        <dl class="mt-4 grid gap-x-4 gap-y-2 border-t pt-3 text-[13px] sm:grid-cols-3">
          <div class="flex min-w-0 items-center gap-1.5">
            <span
              class="icon-[lucide--map-pin] size-4 shrink-0"
              aria-hidden="true"
            />
            <span class="truncate">{place()}</span>
          </div>
          <Show when={workplaceKey(props.job.workplace)}>
            {(key) => (
              <div class="flex items-center gap-1.5">
                <span
                  class="icon-[lucide--house] size-4 shrink-0"
                  aria-hidden="true"
                />
                {t(key())}
              </div>
            )}
          </Show>
          <Show when={props.job.employment_type}>
            {(type) => (
              <div class="flex min-w-0 items-center gap-1.5">
                <span
                  class="icon-[lucide--clock] size-4 shrink-0"
                  aria-hidden="true"
                />
                <span class="truncate">{type()}</span>
              </div>
            )}
          </Show>
        </dl>
        <div class="relative mt-auto flex h-16 items-center justify-end gap-2 border-t border-foreground/5">
          <SaveButton job={props.job} />
          <AppliedButton job={props.job} />
          <a
            href={props.job.url}
            target="_blank"
            rel="noopener"
            class={cn(buttonVariants({ variant: "brand", size: "cta" }))}
          >
            {t("JOB.APPLY")}
            <span
              class="icon-[lucide--arrow-up-right] size-4"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
      <div class="pointer-events-none p-1 sm:absolute sm:inset-y-1 sm:right-1 sm:w-41 sm:p-0 [&>div]:h-full">
        <SalaryTile job={props.job} />
      </div>
    </Card>
  );
}
