import { For, Show, type ParentProps } from "solid-js";
import { useLocale, usePlural, useT } from "@/i18n";
import { sourceName, formatDay } from "@/lib/utils/format";
import {
  CONTRACT_LABELS,
  IR35_LABELS,
  SENIORITY_LABELS,
  WORKING_TIME_LABELS,
  WORKPLACE_LABELS,
} from "@/lib/config/constants";
import type { Job, JobDetail } from "@/openapi";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

function Fact(props: ParentProps<{ icon: string }>) {
  return (
    <div class="flex min-w-0 items-center gap-1">
      <span class={[props.icon, "size-4 shrink-0"]} aria-hidden="true" />
      <span class="truncate">{props.children}</span>
    </div>
  );
}

/** The count of a job's other places, opening the list of them. */
function OtherPlaces(props: { count: number; places: string[] }) {
  const t = useT();
  return (
    <Popover>
      <PopoverTrigger
        render={(trigger) => (
          <button
            {...trigger}
            type="button"
            class="relative shrink-0 rounded-full outline-none after:absolute after:-inset-2 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        )}
      >
        <Badge variant="solid" size="tag" class="h-4 rounded-full">
          {t("JOB.MORE_LOCATIONS", { n: props.count })}
        </Badge>
      </PopoverTrigger>
      <PopoverContent align="start">
        <ul class="-m-4 flex max-h-60 flex-col gap-1.5 overflow-y-auto p-4 text-[13px]/4">
          <For each={props.places}>{(place) => <li>{place}</li>}</For>
          <Show when={props.count > props.places.length}>
            <li class="text-muted-foreground">
              {t("JOB.MORE_LOCATIONS", {
                n: props.count - props.places.length,
              })}
            </li>
          </Show>
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/** Jobright's metadata grid, place, job type and work model, on the job's own page also level, source, date and the other places. */
export function JobFacts(props: { job: Job; detail?: JobDetail }) {
  const t = useT();
  const plural = usePlural();
  const locale = useLocale();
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
    <dl class="grid gap-x-1.5 gap-y-2 text-[13px]/4 sm:grid-cols-2">
      <div class="flex min-w-0 items-center gap-1">
        <span
          class="icon-[lucide--map-pin] size-4 shrink-0"
          aria-hidden="true"
        />
        <span class={props.detail ? undefined : "truncate"}>
          {places()[0] ?? t("JOB.LOCATION_UNKNOWN")}
        </span>
        <Show when={morePlaces()}>
          <Show
            when={props.detail}
            fallback={
              <Badge
                variant="solid"
                size="tag"
                class="h-4 shrink-0 rounded-full"
              >
                {t("JOB.MORE_LOCATIONS", { n: morePlaces() })}
              </Badge>
            }
          >
            {(detail) => (
              <OtherPlaces
                count={morePlaces()}
                places={[
                  ...new Set([
                    ...places(),
                    ...detail().sources.flatMap((s) => s.locations.slice(0, 1)),
                  ]),
                ].filter((place) => place && place !== places()[0])}
              />
            )}
          </Show>
        </Show>
      </div>
      <Show when={contract()}>
        {(text) => <Fact icon="icon-[lucide--clock]">{text()}</Fact>}
      </Show>
      <Show when={workplace()}>
        {(key) => <Fact icon="icon-[lucide--house]">{t(key())}</Fact>}
      </Show>
      <Show when={props.detail && props.job.seniority}>
        {(seniority) => (
          <Fact icon="icon-[lucide--chart-no-axes-column]">
            {t(SENIORITY_LABELS[seniority()])}
          </Fact>
        )}
      </Show>
      <Show when={props.detail && props.job.experience_years}>
        {(years) => (
          <Fact icon="icon-[lucide--award]">
            {plural("SENIORITY.EXPERIENCE", years())}
          </Fact>
        )}
      </Show>
      <Show when={props.detail}>
        <Fact icon="icon-[lucide--database]">
          {t("JOB.VIA", { source: sourceName(props.job.source, t) })}
        </Fact>
        <Fact icon="icon-[lucide--calendar]">
          {t(props.job.posted_at ? "JOB.POSTED" : "JOB.FOUND", {
            when: formatDay(
              props.job.posted_at ?? props.job.first_seen,
              locale(),
            ),
          })}
        </Fact>
      </Show>
    </dl>
  );
}
