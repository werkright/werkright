import { Show, type ParentProps } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { sourceName } from "@/lib/utils/format";
import { workplaceKey } from "@/lib/utils/job";
import type { Job } from "@/openapi/model";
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
  // "Remote" often stands in the location already.
  const workplace = () => {
    const key = workplaceKey(props.job.workplace);
    return key && t(key).toLowerCase() !== places()[0]?.toLowerCase()
      ? key
      : null;
  };
  const day = (iso: string) =>
    new Date(iso).toLocaleDateString(locale(), { dateStyle: "medium" });
  return (
    <dl
      class={[
        "grid gap-x-1.5 gap-y-2 text-[13px] leading-4",
        props.columns === 3
          ? "sm:grid-flow-col sm:grid-cols-3 sm:grid-rows-2"
          : "sm:grid-cols-2",
      ]}
    >
      <div class="flex min-w-0 items-center gap-1">
        <span
          class="icon-[lucide--map-pin] size-4 shrink-0"
          aria-hidden="true"
        />
        <span class="truncate">{places()[0] ?? t("JOB.LOCATION_UNKNOWN")}</span>
        <Show when={places().length > 1}>
          <Badge variant="solid" size="tag" class="h-4 shrink-0 rounded-full">
            {t("JOB.MORE_LOCATIONS", { n: places().length - 1 })}
          </Badge>
        </Show>
      </div>
      <Show when={workplace()} fallback={gap()}>
        {(key) => <Fact icon="icon-[lucide--house]">{t(key())}</Fact>}
      </Show>
      <Show when={props.job.employment_type} fallback={gap()}>
        {(type) => <Fact icon="icon-[lucide--clock]">{type()}</Fact>}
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
            {t("JOB.FOUND", { when: day(props.job.first_seen) })}
          </Fact>
        }
      >
        {(posted) => (
          <Fact icon="icon-[lucide--calendar]">
            {t("JOB.POSTED", { when: day(posted()) })}
          </Fact>
        )}
      </Show>
    </dl>
  );
}
