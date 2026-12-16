import { For, Show } from "solid-js";
import { useT } from "@/i18n";
import { workplaceKey } from "@/lib/utils/job";
import type { JobDetail } from "@/openapi/model";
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
      <Show when={workplaceKey(props.job.workplace)}>
        {(key) => (
          <Badge variant="mint" size="tag-lg">
            {t(key())}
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
