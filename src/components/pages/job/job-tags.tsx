import { For, Show } from "solid-js";
import { useT } from "@/i18n";
import { WORKPLACE_LABELS } from "@/lib/config/constants";
import type { JobDetail } from "@/openapi";
import { Badge } from "@/components/ui/badge";

/** Jobright's green tags under the summary, ours from the job type, work model and countries. */
export function JobTags(props: { job: JobDetail }) {
  const t = useT();
  return (
    <div class="flex flex-wrap gap-1">
      <Show when={props.job.employment_type}>
        {(type) => (
          <Badge variant="mint" size="tag-lg">
            {type()}
          </Badge>
        )}
      </Show>
      <Show when={props.job.workplace}>
        {(workplace) => (
          <Badge variant="mint" size="tag-lg">
            {t(WORKPLACE_LABELS[workplace()])}
          </Badge>
        )}
      </Show>
      <For each={props.job.countries}>
        {(country) => (
          <Badge variant="mint" size="tag-lg">
            {country}
          </Badge>
        )}
      </For>
      <Show when={props.job.pay}>
        <Badge variant="secondary" size="tag-lg">
          <span
            class="icon-[lucide--circle-check] size-4 text-success"
            aria-hidden="true"
          />
          {t("SALARY.STATED")}
        </Badge>
      </Show>
    </div>
  );
}
