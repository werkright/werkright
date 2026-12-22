import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import {
  useEstimateParts,
  usePayParts,
  useStatedPay,
} from "@/hooks/jobs/use-stated-pay";
import { useLocale, useT } from "@/i18n";
import { ago, sourceName } from "@/lib/utils/format";
import type { Track } from "@/hooks/ui/use-film";
import type { Job } from "@/openapi";
import { titles } from "@/lib/utils/translation";

// Every length of the film is in em of its stage, 64em wide and 36em high, so it scales with the window.

export function FilmLogo(props: { job: Job; class: string }) {
  return (
    <span
      class={[
        "grid shrink-0 place-items-center overflow-hidden rounded-[20%] bg-white p-[0.35em] ring-1 ring-black/10 ring-inset",
        props.class,
      ]}
    >
      <img
        src={`/providers/${props.job.source}.svg`}
        alt=""
        class="size-full object-contain"
      />
    </span>
  );
}

/** A small job on the wall. */
export function FilmChip(props: { job: Job }) {
  const locale = useLocale();
  return (
    <div class="flex h-[3.4em] w-max shrink-0 items-center gap-[0.7em] rounded-[0.5em] bg-white pr-[1.2em] pl-[0.6em]">
      <FilmLogo job={props.job} class="size-[2.3em]" />
      <div>
        <div class="max-w-[13em] truncate text-[0.95em]/[1.2] font-semibold">
          {titles(props.job, locale()).shown}
        </div>
        <div class="mt-[0.35em] flex gap-[0.4em]">
          <span class="h-[0.55em] w-[4.4em] bg-black/6" />
          <span class="h-[0.55em] w-[3em] bg-black/6" />
        </div>
      </div>
    </div>
  );
}

/** The site's job card in the film's own measure, its pay tile rolls in by `pay`. */
export function FilmCard(props: {
  job: Job;
  tile: (el: Element) => void;
  amount: (el: Element) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const stated = usePayParts(() => props.job);
  const text = useStatedPay(() => props.job);
  const estimate = useEstimateParts(() => props.job);
  const low = () => stated()?.low ?? estimate()?.low ?? "?";
  // A stated pay stands alone, its month or hour never next to our yearly estimate.
  const high = () => (stated() ? stated()?.high : estimate()?.high);
  return (
    <div class="relative h-[10.4em] w-[42em] rounded-[1em] bg-white pr-[10.6em] shadow-[0_0.6em_1.8em_rgb(0_0_0/0.05)]">
      <div class="flex gap-[1em] px-[1.2em] pt-[1.1em]">
        <FilmLogo job={props.job} class="size-[4em]" />
        <div class="min-w-0">
          <span class="inline-block rounded-[0.4em] bg-brand/15 px-[0.6em] py-[0.15em]">
            <span class="block text-[0.75em] font-medium">
              {ago(props.job.posted_at ?? props.job.first_seen, locale())}
            </span>
          </span>
          <div class="truncate text-[1.35em]/[1.3] font-semibold">
            {titles(props.job, locale()).shown}
          </div>
          <div class="truncate text-[0.9em] text-black/55">
            {props.job.company ?? sourceName(props.job.source)}
          </div>
        </div>
      </div>
      <div class="absolute right-[11.4em] bottom-[0.9em] left-[1.2em] flex items-center justify-between">
        <span class="flex items-center gap-[0.4em]">
          <span class="icon-[lucide--map-pin] size-[1em]" />
          <span class="max-w-[16em] truncate text-[0.9em]">
            {props.job.locations[0]}
          </span>
        </span>
        <span class="grid h-[2.3em] w-[8.4em] place-items-center rounded-full bg-brand">
          <span class="text-[0.9em] font-bold uppercase">{t("JOB.APPLY")}</span>
        </span>
      </div>
      <div
        ref={props.tile}
        class={[
          "absolute inset-y-[0.5em] right-[0.5em] flex w-[9.8em] flex-col items-center justify-center rounded-[0.8em] bg-linear-to-b from-tile text-white",
          text() ? "to-tile-stated" : "to-tile-pending",
        ]}
      >
        <div class="h-[2em] overflow-hidden">
          <div ref={props.amount} class="text-[1.45em]/[1.38] font-semibold">
            <div class="text-brand">{low()}</div>
          </div>
        </div>
        <div class="text-[0.95em] text-white/80">
          <Show when={high()} fallback={stated()?.period}>
            {(to) => (
              <>
                {t("PAY.TO")} {to()}
              </>
            )}
          </Show>
        </div>
        <div class="mt-[0.6em] w-[9.5em] text-center text-[0.85em] font-semibold uppercase">
          {t(
            text()
              ? "SALARY.TITLE"
              : estimate()?.day
                ? "SALARY.ESTIMATED_DAY"
                : "SALARY.ESTIMATED",
          )}
        </div>
      </div>
    </div>
  );
}

/** The film's own pointer, it moves and presses by its two tracks. */
export function FilmCursor(props: {
  move: (el: Element) => void;
  press: (el: Element) => void;
}) {
  return (
    <div ref={props.move} class="absolute top-0 left-0 z-20 opacity-0">
      <svg
        ref={props.press}
        viewBox="0 0 24 24"
        class="size-[4.6em] drop-shadow-[0_0.3em_0.5em_rgb(0_0_0/0.25)]"
        aria-hidden="true"
      >
        <path
          d="M3 2.5 20.5 10l-7.4 2.7L10.2 20z"
          fill="#fff"
          stroke="#000"
          stroke-width="1.3"
          stroke-linejoin="round"
        />
        <path
          d="m13.1 12.7 4.6 5.6-3 2.4-4.5-5.3z"
          fill="var(--color-brand)"
          stroke="#000"
          stroke-width="1.3"
          stroke-linejoin="round"
        />
      </svg>
    </div>
  );
}

/** One line under a scene. */
export function FilmCaption(props: {
  track: Track;
  from: number;
  to: number;
  children: JSX.Element;
}) {
  return (
    <div
      ref={props.track(() => [
        [props.from, { opacity: 0, translate: "0 1em" }],
        [props.from + 0.4, { opacity: 1, translate: "0 0" }],
        [props.to - 0.3, { opacity: 1, translate: "0 0" }],
        [props.to, { opacity: 0, translate: "0 0" }],
      ])}
      class="absolute inset-x-0 bottom-[1.6em] z-10 text-center opacity-0"
    >
      <span class="text-[2.3em]/[1] font-semibold tracking-tight">
        {props.children}
      </span>
    </div>
  );
}
