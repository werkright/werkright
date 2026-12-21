import { For, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { EVENT_KINDS } from "@/lib/config/constants";
import { formatDay } from "@/lib/utils/format";
import {
  ApplicationStatus,
  EventKind,
  Origin,
  type ApplicationDetail,
  type Event,
} from "@/openapi";

const CLOSED: ApplicationStatus[] = [
  ApplicationStatus.accepted,
  ApplicationStatus.rejected,
  ApplicationStatus.withdrawn,
  ApplicationStatus.archived,
];

const now = () => Temporal.Now.instant().toString();

const GOOD: EventKind[] = [EventKind.offer, EventKind.accepted];
const BAD: EventKind[] = [EventKind.rejected, EventKind.withdrawn];

const days = (from: string, to: string) =>
  Math.round(
    Temporal.Instant.from(from)
      .until(Temporal.Instant.from(to))
      .total({ unit: "hours" }) / 24,
  );

/** The application's steps left to right with the days between them, open ones end at today. */
export function ApplicationTrack(props: { application: ApplicationDetail }) {
  const t = useT();
  const locale = useLocale();
  const steps = () => props.application.timeline;
  // An open application ends at today, once its last step is at least a day old.
  const waiting = () => {
    const last = steps().at(-1);
    return (
      !CLOSED.includes(props.application.status) &&
      last !== undefined &&
      days(last.at, now()) >= 1
    );
  };
  const gap = (n: number) =>
    n <= 0 ? t("TRACK.SAME_DAY") : t("TRACK.DAYS", { n });

  const Step = (step: { event: Event }) => {
    const meta = () => EVENT_KINDS.find((e) => e.kind === step.event.kind);
    return (
      <li class="flex w-32 shrink-0 flex-col items-center gap-1 text-center wrap-break-word hyphens-auto">
        <span
          class={[
            "grid size-8 place-items-center rounded-full ring-1",
            GOOD.includes(step.event.kind)
              ? "bg-brand text-brand-foreground ring-brand"
              : BAD.includes(step.event.kind)
                ? "bg-destructive/80 text-white ring-destructive"
                : "bg-brand/15 text-foreground ring-brand/40",
          ]}
          title={step.event.text || undefined}
        >
          <span
            class={`${meta()?.icon ?? "icon-[lucide--dot]"} size-4`}
            aria-hidden="true"
          />
        </span>
        <span class="text-xs font-medium">
          {t(meta()?.key ?? "EVENT.NOTE")}
        </span>
        <span class="text-[11px] text-muted-foreground">
          {formatDay(step.event.at, locale())}
          <Show when={step.event.origin === Origin.agent}>
            {" · "}
            {t("EVENT.BY_AGENT")}
          </Show>
        </span>
        <Show when={step.event.text}>
          <span
            class="line-clamp-2 text-[11px] text-muted-foreground"
            title={step.event.text}
          >
            {step.event.text}
          </span>
        </Show>
      </li>
    );
  };

  const Gap = (gapProps: { n: number; dashed?: boolean }) => (
    <li
      aria-hidden="true"
      class="flex min-w-12 flex-1 flex-col items-center pt-2.5"
    >
      <span
        class={[
          "w-full border-t-2",
          gapProps.dashed ? "border-dashed border-border" : "border-border",
        ]}
      />
      <span class="mt-1 text-[11px] whitespace-nowrap text-muted-foreground">
        {gap(gapProps.n)}
      </span>
    </li>
  );

  return (
    <Show
      when={steps().length}
      fallback={
        <p class="text-[13px] text-muted-foreground">{t("TRACK.EMPTY")}</p>
      }
    >
      <ol
        class="flex items-start overflow-x-auto pb-1"
        aria-label={t("TRACK.LABEL")}
      >
        <For each={steps()}>
          {(event, i) => (
            <>
              <Show when={i() > 0}>
                <Gap n={days(steps()[i() - 1]?.at ?? event.at, event.at)} />
              </Show>
              <Step event={event} />
            </>
          )}
        </For>
        <Show when={waiting()}>
          <Gap n={days(steps().at(-1)?.at ?? now(), now())} dashed />
          <li class="flex w-20 shrink-0 flex-col items-center gap-1 text-center">
            <span class="grid size-8 place-items-center rounded-full border-2 border-dashed border-border text-muted-foreground">
              <span class="icon-[lucide--clock] size-4" aria-hidden="true" />
            </span>
            <span class="text-xs font-medium">{t("TRACK.TODAY")}</span>
          </li>
        </Show>
      </ol>
    </Show>
  );
}
