import type { JSX } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";
import { ConfirmAction } from "@/components/elements/feedback/confirm-action";
import { useCollections } from "@/components/provider/state/collections-provider";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useLocale, usePlural, useT } from "@/i18n";
import { EVENT_KINDS, intlLocale } from "@/lib/config/constants";
import { isOpen } from "@/lib/utils/applications";
import { dayOf, formatDay, today } from "@/lib/utils/format";
import {
  EventKind,
  Origin,
  type ApplicationDetail,
  type Event,
} from "@/openapi";

const GOOD: EventKind[] = [EventKind.offer, EventKind.accepted];
const BAD: EventKind[] = [EventKind.rejected, EventKind.withdrawn];

const days = (from: string, to: string) => dayOf(from).until(dayOf(to)).days;

const planned = (event: Event | undefined) =>
  event !== undefined && days(today(), event.at) > 0;

// From a 29.5rem wide row on the steps stand side by side, as many as the row has room for.
// A narrower row and a fully opened track, which is no container, list them below each other.
const roomFor = (back: number, total: number) => {
  if (back < 3) return "";
  if (back === 3)
    return total === 4 ? "hidden @[33rem]:flex" : "hidden @[37rem]:flex";
  return total === 5 ? "hidden @[41rem]:flex" : "hidden @[45rem]:flex";
};

/** A circle with its line to the next one, and what stands beside or below it. */
function Point(props: {
  icon: string;
  circle: string;
  line?: { dashed: boolean; label: string } | undefined;
  class: JSX.ClassValue;
  children: JSX.Element;
}) {
  const stroke = () =>
    props.line?.dashed
      ? "border-dashed border-foreground/30"
      : "border-foreground/20";
  return (
    <li
      class={[
        "relative flex gap-3 @[29.5rem]:min-w-0 @[29.5rem]:flex-col @[29.5rem]:gap-1.5",
        props.class,
      ]}
    >
      <div
        class="flex shrink-0 flex-col items-center @[29.5rem]:flex-row"
        aria-hidden="true"
      >
        <span
          class={[
            "grid size-7 shrink-0 place-items-center rounded-full",
            props.circle,
          ]}
        >
          <span class={[props.icon, "size-3.5"]} />
        </span>
        <Show when={props.line}>
          <span
            class={[
              "flex-1 border-l-2 @[29.5rem]:border-t-2 @[29.5rem]:border-l-0",
              stroke(),
            ]}
          />
          <Show when={props.line?.label}>
            <span class="hidden px-1.5 text-xs whitespace-nowrap text-muted-foreground @[29.5rem]:block">
              {props.line?.label}
            </span>
            <span
              class={["hidden flex-1 border-t-2 @[29.5rem]:block", stroke()]}
            />
          </Show>
        </Show>
      </div>
      <div
        class={[
          "flex min-w-0 flex-col items-start pt-1 text-xs @[29.5rem]:py-0 @[29.5rem]:pr-3",
          props.line && "pb-3",
        ]}
      >
        {props.children}
      </div>
    </li>
  );
}

/** What one step says. Its name opens the whole text and the way to take it out again. */
function StepText(props: {
  application: number;
  event: Event;
  /** The days since the step before, a list has no line to write them on. */
  since: string;
  /** How far off a planned step is. */
  until: string;
  full: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const collections = useCollections();
  const [open, setOpen] = createSignal(false);
  const name = () =>
    t(
      EVENT_KINDS.find((e) => e.kind === props.event.kind)?.key ?? "EVENT.NOTE",
    );
  const day = () => formatDay(props.event.at, locale());
  const detail = () =>
    [
      day(),
      props.until,
      props.event.origin === Origin.agent && t("EVENT.BY_AGENT"),
    ]
      .filter(Boolean)
      .join(" · ");
  return (
    <>
      <Popover open={open()} onOpenChange={setOpen}>
        <PopoverTrigger class="cursor-pointer rounded-sm text-left font-medium wrap-anywhere hyphens-auto after:absolute after:inset-0 hover:underline">
          {name()}
        </PopoverTrigger>
        {/* A closed popover stays in the page, a tracker has hundreds of steps. */}
        <Show when={open()}>
          <PopoverContent
            align="start"
            class="w-80 max-w-[calc(100vw-2rem)] gap-2"
          >
            <PopoverTitle>{name()}</PopoverTitle>
            <p class="text-[13px] text-muted-foreground">{detail()}</p>
            <Show when={props.event.text}>
              <p class="max-h-60 overflow-y-auto text-[13px] wrap-anywhere whitespace-pre-line">
                {props.event.text}
              </p>
            </Show>
            <div class="mt-1 -mb-1 -ml-2.5">
              <ConfirmAction
                variant="ghost"
                size="chip"
                title={t("APPLICATIONS.EVENT_REMOVE_TITLE")}
                text={t("APPLICATIONS.EVENT_REMOVE_TEXT", {
                  step: name(),
                  date: day(),
                })}
                confirm={t("APPLICATIONS.REMOVE")}
                onConfirm={() => {
                  setOpen(false);
                  collections.removeEvent(props.application, props.event.id);
                  // The focus was on the step that goes away.
                  setTimeout(() =>
                    document
                      .getElementById(`application-${props.application}`)
                      ?.querySelector<HTMLElement>("ol button, a, button")
                      ?.focus(),
                  );
                }}
              >
                <span
                  class="icon-[lucide--trash-2] size-4"
                  aria-hidden="true"
                />
                {t("APPLICATIONS.EVENT_REMOVE")}
              </ConfirmAction>
            </div>
          </PopoverContent>
        </Show>
      </Popover>
      <span class="text-muted-foreground">
        {detail()}
        <Show when={props.since}>
          <span class="@[29.5rem]:hidden">
            {" · "}
            {props.since}
          </span>
        </Show>
      </span>
      <Show when={props.event.text}>
        <span
          class={[
            "mt-1 wrap-anywhere hyphens-auto whitespace-pre-line text-muted-foreground",
            !props.full && "line-clamp-8",
          ]}
        >
          {props.event.text}
        </span>
      </Show>
    </>
  );
}

/** The application's steps in time order with the days between them, an open one also shows today. */
export function ApplicationTrack(props: { application: ApplicationDetail }) {
  const t = useT();
  const plural = usePlural();
  const locale = useLocale();
  const [all, setAll] = createSignal(false);
  const steps = () => props.application.timeline;
  const total = () => steps().length;
  const shown = () => (all() ? steps() : steps().slice(-5));

  /** Today stands after the last step of the past, once that is at least a day old. */
  const todayFollows = (event: Event, next: Event | undefined) =>
    isOpen(props.application.status) &&
    days(event.at, today()) > 0 &&
    (!next || planned(next));
  const gap = (from: string, to: string) => {
    const n = days(from, to);
    return n > 0 ? plural("TRACK.DAYS", n) : "";
  };
  const until = (at: string) =>
    new Intl.RelativeTimeFormat(intlLocale(locale()), {
      numeric: "auto",
    }).format(days(today(), at), "day");

  return (
    <Show
      when={total()}
      fallback={
        <p class="text-[13px] text-muted-foreground">{t("TRACK.EMPTY")}</p>
      }
    >
      <div class={all() ? "" : "@container"}>
        <ol
          class="flex flex-col @[29.5rem]:flex-row"
          aria-label={t("TRACK.LABEL")}
        >
          <Show when={total() > 3}>
            <Point
              icon="icon-[lucide--ellipsis]"
              circle="bg-muted text-muted-foreground"
              line={{ dashed: false, label: "" }}
              class={
                all() || total() > 5
                  ? "@[29.5rem]:w-20 @[29.5rem]:shrink-0"
                  : total() === 4
                    ? "@[29.5rem]:w-20 @[29.5rem]:shrink-0 @[33rem]:hidden"
                    : "@[29.5rem]:w-20 @[29.5rem]:shrink-0 @[41rem]:hidden"
              }
            >
              <button
                type="button"
                class="cursor-pointer rounded-sm text-left font-medium underline underline-offset-2 after:absolute after:inset-0"
                aria-expanded={all() ? "true" : "false"}
                onClick={() => setAll(!all())}
              >
                <Show when={!all()} fallback={t("TRACK.LESS")}>
                  <span class="@[37rem]:hidden">
                    {plural("TRACK.EARLIER", total() - 3)}
                  </span>
                  <span class="hidden @[37rem]:inline @[45rem]:hidden">
                    {plural("TRACK.EARLIER", total() - 4)}
                  </span>
                  <span class="hidden @[45rem]:inline">
                    {plural("TRACK.EARLIER", total() - 5)}
                  </span>
                </Show>
              </button>
            </Point>
          </Show>
          <For each={shown()}>
            {(event, i) => {
              const next = () => shown()[i() + 1];
              const before = () =>
                steps()[total() - shown().length + i() - 1] ?? event;
              const waits = () => todayFollows(event, next());
              return (
                <>
                  <Point
                    icon={
                      EVENT_KINDS.find((e) => e.kind === event.kind)?.icon ??
                      "icon-[lucide--dot]"
                    }
                    circle={
                      planned(event)
                        ? "border-2 border-dashed border-foreground/30 text-muted-foreground"
                        : GOOD.includes(event.kind)
                          ? "bg-brand text-brand-foreground"
                          : BAD.includes(event.kind)
                            ? "bg-[#c8102e] text-white"
                            : "bg-brand/20 text-foreground"
                    }
                    line={
                      waits() || next()
                        ? {
                            dashed: waits() || planned(next()),
                            label: waits()
                              ? gap(event.at, today())
                              : planned(next())
                                ? ""
                                : gap(event.at, next()?.at ?? event.at),
                          }
                        : undefined
                    }
                    class={[
                      "@[29.5rem]:max-w-64 @[29.5rem]:flex-1",
                      !all() && roomFor(shown().length - 1 - i(), total()),
                    ]}
                  >
                    <StepText
                      application={props.application.id}
                      event={event}
                      since={planned(event) ? "" : gap(before().at, event.at)}
                      until={planned(event) ? until(event.at) : ""}
                      full={all()}
                    />
                  </Point>
                  <Show when={waits()}>
                    <Point
                      icon="icon-[lucide--clock]"
                      circle="border-2 border-dashed border-foreground/30 text-muted-foreground"
                      line={next() && { dashed: true, label: "" }}
                      class={
                        next()
                          ? "@[29.5rem]:max-w-64 @[29.5rem]:flex-1"
                          : "@[29.5rem]:w-12 @[29.5rem]:shrink-0"
                      }
                    >
                      <span class="font-medium">{t("TRACK.TODAY")}</span>
                      <span class="text-muted-foreground @[29.5rem]:hidden">
                        {gap(event.at, today())}
                      </span>
                    </Point>
                  </Show>
                </>
              );
            }}
          </For>
        </ol>
      </div>
    </Show>
  );
}
