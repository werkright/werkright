import { payFromText } from "@/lib/utils/format";
import { For, Show } from "solid-js";
import { useT } from "@/i18n";
import {
  CONTRACT_LABELS,
  IR35_LABELS,
  SENIORITY_LABELS,
  WORKING_TIME_LABELS,
  WORKPLACE_LABELS,
} from "@/lib/config/constants";
import type { JobDetail } from "@/openapi";
import { marketsFirst } from "@/lib/config/constants";

/** Country tags shown, the rest are counted. */
const COUNTRY_TAGS = 4;
import { Badge } from "@/components/ui/badge";

/** Jobright's green tags under the summary, ours from the job type, level, work model and countries. */
export function JobTags(props: { job: JobDetail }) {
  const t = useT();
  const countries = () => marketsFirst(props.job.countries);
  return (
    <div class="flex flex-wrap gap-1">
      <Show when={props.job.contract}>
        {(contract) => (
          <Badge variant="mint" size="tag-lg">
            {t(CONTRACT_LABELS[contract()])}
          </Badge>
        )}
      </Show>
      <Show when={props.job.ir35}>
        {(ir35) => (
          <Badge variant="mint" size="tag-lg">
            {t(IR35_LABELS[ir35()])}
          </Badge>
        )}
      </Show>
      <Show when={props.job.working_time}>
        {(time) => (
          <Badge variant="mint" size="tag-lg">
            {t(WORKING_TIME_LABELS[time()])}
          </Badge>
        )}
      </Show>
      <Show when={props.job.seniority}>
        {(level) => (
          <Badge variant="mint" size="tag-lg">
            {t(SENIORITY_LABELS[level()])}
          </Badge>
        )}
      </Show>
      <Show when={props.job.experience_years}>
        {(n) => (
          <Badge variant="mint" size="tag-lg">
            {t("SENIORITY.EXPERIENCE", { n: n() })}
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
      <For each={countries().slice(0, COUNTRY_TAGS)}>
        {(country) => (
          <Badge variant="mint" size="tag-lg">
            {country}
          </Badge>
        )}
      </For>
      <Show when={countries().length > COUNTRY_TAGS}>
        <Badge variant="mint" size="tag-lg">
          {t("JOB.MORE_LOCATIONS", { n: countries().length - COUNTRY_TAGS })}
        </Badge>
      </Show>
      <Show when={props.job.pay}>
        <Badge variant="secondary" size="tag-lg">
          <span
            class="icon-[lucide--circle-check] size-4 text-success"
            aria-hidden="true"
          />
          {t(payFromText(props.job.pay) ? "SALARY.FROM_TEXT" : "SALARY.STATED")}
        </Badge>
      </Show>
    </div>
  );
}
