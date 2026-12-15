import { Show } from "solid-js";
import { useLocale, useT } from "../../../i18n";
import { ago, sourceName } from "../../../lib/utils/format";
import { workplaceKey } from "../../../lib/utils/job";
import type { JobDetail } from "../../../openapi/model";
import { CompanyTile } from "../../elements/job/company-tile";

/** Company, title and the facts grid at the top of the detail card. */
export function JobSummary(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  return (
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-3 text-sm">
        <CompanyTile job={props.job} size="sm" />
        <span>
          <span class="font-medium">{props.job.company}</span>
          <span class="text-muted-foreground">
            {" · "}
            {ago(props.job.posted_at ?? props.job.first_seen, locale())}
          </span>
        </span>
      </div>
      <h2 class="mt-4 text-xl font-bold">{props.job.title}</h2>
      <dl class="mt-5 grid gap-x-6 gap-y-2 text-[13px] sm:grid-cols-2">
        <div class="flex items-center gap-1.5">
          <span
            class="icon-[lucide--map-pin] size-4 shrink-0"
            aria-hidden="true"
          />
          {props.job.locations.join(" · ") || t("JOB.LOCATION_UNKNOWN")}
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
            <div class="flex items-center gap-1.5">
              <span
                class="icon-[lucide--clock] size-4 shrink-0"
                aria-hidden="true"
              />
              {type()}
            </div>
          )}
        </Show>
        <div class="flex items-center gap-1.5">
          <span
            class="icon-[lucide--database] size-4 shrink-0"
            aria-hidden="true"
          />
          {t("JOB.VIA", { source: sourceName(props.job.source) })}
        </div>
      </dl>
    </div>
  );
}
