import { Show, type ParentProps } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { sourceName, formatDay } from "@/lib/utils/format";
import {
  CONTRACT_LABELS,
  IR35_LABELS,
  WORKING_TIME_LABELS,
  WORKPLACE_LABELS,
} from "@/lib/config/constants";
import type { Job } from "@/openapi";
import { Badge } from "@/components/ui/badge";

function Fact(props: ParentProps<{ icon: string }>) {
  return (
    <div class="flex min-w-0 items-center gap-1">
      <span class={[props.icon, "size-4 shrink-0"]} aria-hidden="true" />
      <span class="truncate">{props.children}</span>
    </div>
  );
}

/** Jobright's metadata grid, place and work model, job type and source, then the date. */
export function JobFacts(props: {
  job: Job;
  columns: 2 | 3;
  withSource?: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  // The card fills its grid column by column, an empty cell keeps the columns aligned.
  const gap = () => (props.columns === 3 ? <div /> : null);
  const places = () => props.job.locations.filter(Boolean);
  // Its own extra places plus the places of the same job's other ads (one card per employer job).
  const morePlaces = () =>
    Math.max(places().length - 1, 0) + props.job.more_places;
  // "Remote" often stands in the location already.
  const workplace = () => {
    const key = props.job.workplace && WORKPLACE_LABELS[props.job.workplace];
    return key && t(key).toLowerCase() !== places()[0]?.toLowerCase()
      ? key
      : null;
  };
  const contract = () =>
    [
      props.job.contract && t(CONTRACT_LABELS[props.job.contract]),
      props.job.ir35 && t(IR35_LABELS[props.job.ir35]),
      props.job.working_time && t(WORKING_TIME_LABELS[props.job.working_time]),
    ]
      .filter(Boolean)
      .join(", ");
  return (
    <dl
      class={[
        "grid gap-x-1.5 gap-y-2 text-[13px]/4",
        props.columns === 3
          ? "sm:grid-flow-col sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] sm:grid-rows-2"
          : "sm:grid-cols-2",
      ]}
    >
      <div class="flex min-w-0 items-center gap-1">
        <span
          class="icon-[lucide--map-pin] size-4 shrink-0"
          aria-hidden="true"
        />
        <span class="truncate">{places()[0] ?? t("JOB.LOCATION_UNKNOWN")}</span>
        <Show when={morePlaces()}>
          <Badge variant="solid" size="tag" class="h-4 shrink-0 rounded-full">
            {t("JOB.MORE_LOCATIONS", { n: morePlaces() })}
          </Badge>
        </Show>
      </div>
      <Show when={workplace()} fallback={gap()}>
        {(key) => <Fact icon="icon-[lucide--house]">{t(key())}</Fact>}
      </Show>
      <Show when={contract()} fallback={gap()}>
        {(text) => <Fact icon="icon-[lucide--clock]">{text()}</Fact>}
      </Show>
      <Show when={props.withSource} fallback={gap()}>
        <Fact icon="icon-[lucide--database]">
          {t("JOB.VIA", { source: sourceName(props.job.source) })}
        </Fact>
      </Show>
      <Show
        when={props.job.posted_at}
        fallback={
          <Fact icon="icon-[lucide--calendar]">
            {t("JOB.FOUND", {
              when: formatDay(props.job.first_seen, locale()),
            })}
          </Fact>
        }
      >
        {(posted) => (
          <Fact icon="icon-[lucide--calendar]">
            {props.columns === 3
              ? formatDay(posted(), locale())
              : t("JOB.POSTED", { when: formatDay(posted(), locale()) })}
          </Fact>
        )}
      </Show>
    </dl>
  );
}
