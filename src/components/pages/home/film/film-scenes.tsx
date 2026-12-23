import { For, Show } from "solid-js";
import { useLandingKind } from "@/hooks/ui/use-landing-kind";
import { useLocale, useT } from "@/i18n";
import { shown, type Frame, type Track } from "@/hooks/ui/use-film";
import {
  FILM_FORM,
  FILM_STATUSES,
  PERIOD_LABELS,
  SALARY_KIND_KEYS,
  STATUS_LABELS,
} from "@/lib/config/constants";
import { formatDay, money } from "@/lib/utils/format";
import type { Job, Salaries } from "@/openapi";
import { titles } from "@/lib/utils/translation";
import {
  FilmCaption,
  FilmCard,
  FilmChip,
  FilmCursor,
  FilmLogo,
} from "./film-parts";

type Scene = { track: Track; jobs: Job[] };

/** The camera moves towards `origin` between two seconds and stays there. */
const zoom = (from: number, to: number, scale: number): Frame[] => [
  [0, { scale: 1 }],
  [from, { scale: 1 }, "cubic-bezier(0.7, 0, 0.2, 1)"],
  [to, { scale }],
];
/** Pressed at this second. */
const pressed = (at: number): Frame[] => [
  [at - 0.12, { scale: 1 }],
  [at, { scale: 0.88 }],
  [at + 0.16, { scale: 1 }],
];
/** The pointer glides in from below the frame, presses at `at` and fades at `to`. */
const cursor = (
  from: number,
  at: number,
  to: number,
  start: string,
  target: string,
): Frame[] => [
  [from, { opacity: 1, translate: start }, "cubic-bezier(0.45, 0, 0.15, 1)"],
  [at - 0.2, { opacity: 1, translate: target }],
  [to - 0.2, { opacity: 1, translate: target }],
  [to, { opacity: 0, translate: target }],
];

/** What jobs pay, then the pointer opens them. */
export function PayScene(props: Scene & { pay: Salaries }) {
  const t = useT();
  const landing = useLandingKind();
  const locale = useLocale();
  const amount = (n: number) => money(n, props.pay.currency, locale());
  const at = (part: "p25" | "p75") => {
    const range = props.pay.range;
    if (!range) return part === "p25" ? "0%" : "100%";
    return `${((range[part] - range.p10) / Math.max(1, range.p90 - range.p10)) * 100}%`;
  };
  return (
    <div
      ref={props.track(() => [
        [0, { opacity: 0 }],
        [0.3, { opacity: 1 }],
        [5.1, { opacity: 1 }],
        [5.3, { opacity: 0 }],
      ])}
      class="absolute inset-0 bg-film opacity-0"
    >
      <div
        ref={props.track(() => zoom(2.4, 3.3, 1.9))}
        class="absolute inset-0 origin-[50%_92%]"
      >
        <div
          ref={props.track(() => [
            [0.1, { translate: "0 5em", opacity: 0 }],
            [0.8, { translate: "0 0", opacity: 1 }],
          ])}
          class="absolute top-[3em] left-[15em] h-[38em] w-[34em] rounded-[1.4em] bg-white px-[3em] pt-[2.4em] shadow-[0_1em_4em_rgb(0_0_0/0.06)]"
        >
          <div class="text-[1.9em]/[1.2] font-semibold">
            {t("HOME.FILM.PAY_TITLE")}
          </div>
          <div class="mt-[1.6em] text-[1em] text-black/50">
            {t(SALARY_KIND_KEYS[landing.kind()].median)}
          </div>
          <div class="h-[4.4em] overflow-hidden">
            <div
              ref={props.track(() => [
                [
                  0.8,
                  { translate: "0 4.6em" },
                  "cubic-bezier(0.2, 0.9, 0.2, 1)",
                ],
                [1.6, { translate: "0 0" }],
              ])}
            >
              <span class="text-[3.6em]/[1.2] font-bold tracking-tight">
                {props.pay.range ? amount(props.pay.range.median) : "€"}
              </span>
            </div>
          </div>
          <div class="relative mt-[1.4em] h-[1.3em] overflow-hidden rounded-full bg-black/6">
            <div
              ref={props.track(() => [
                [1.2, { scale: "0 1" }],
                [2.1, { scale: "1 1" }],
              ])}
              class="absolute inset-y-0 origin-left rounded-full bg-brand"
              style={{ left: at("p25"), right: `calc(100% - ${at("p75")})` }}
            />
          </div>
          <Show when={props.pay.range}>
            {(range) => (
              <div class="mt-[1.3em] flex justify-between">
                <For
                  each={[
                    { label: t("SALARIES.LOW"), value: amount(range().p10) },
                    {
                      label: t("SALARIES.MIDDLE"),
                      value: `${amount(range().p25)} ${t("PAY.TO")} ${amount(range().p75)}`,
                    },
                    { label: t("SALARIES.HIGH"), value: amount(range().p90) },
                  ]}
                >
                  {(part, i) => (
                    <div
                      ref={props.track(() => [
                        [1.5 + i() * 0.15, { opacity: 0 }],
                        [1.9 + i() * 0.15, { opacity: 1 }],
                      ])}
                    >
                      <div class="text-[1em] text-black/50">{part.label}</div>
                      <div class="text-[1.3em] font-semibold">{part.value}</div>
                    </div>
                  )}
                </For>
              </div>
            )}
          </Show>
          <div
            ref={props.track(() => pressed(4.6))}
            class="mx-auto mt-[2.6em] grid h-[3.6em] w-[15em] place-items-center rounded-full bg-black text-white"
          >
            <span class="text-[1.3em] font-semibold">{t("HOME.F1_CTA")}</span>
          </div>
        </div>
      </div>
      <FilmCursor
        move={props.track(() =>
          cursor(3.2, 4.6, 5.2, "54em 38em", "41.6em 21.6em"),
        )}
        press={props.track(() => pressed(4.6))}
      />
    </div>
  );
}

const WALL_ROWS = [0, 1, 2, 3, 4, 5, 6, 7];
/** Where the three picked jobs stand on the wall, and the card each one becomes. */
const PICKS = [
  { from: "19em 5.4em", to: "11em 1.8em" },
  { from: "33em 14.6em", to: "11em 12.8em" },
  { from: "8em 23.8em", to: "11em 23.8em" },
];

/** The green wall of jobs, three of them light up and fly out. */
export function WallScene(props: Scene) {
  const t = useT();
  const row = (n: number) =>
    Array.from({ length: 9 }, (_, i) => {
      const job = props.jobs[(n * 5 + i * 3) % props.jobs.length];
      return job;
    }).filter((job) => job !== undefined);
  return (
    <div
      ref={props.track(() => [
        [4.75, { opacity: 0, clipPath: "circle(0% at 52% 78%)" }],
        [4.76, { opacity: 1, clipPath: "circle(3% at 52% 78%)" }],
        [5.5, { opacity: 1, clipPath: "circle(120% at 52% 78%)" }],
        [9.1, { opacity: 1, clipPath: "circle(120% at 52% 78%)" }],
        [9.4, { opacity: 0, clipPath: "circle(120% at 52% 78%)" }],
      ])}
      class="absolute inset-0 overflow-hidden bg-brand opacity-0"
    >
      <div class="absolute top-[0.9em] left-0 flex flex-col gap-[1.2em]">
        <For each={WALL_ROWS}>
          {(n) => (
            <div
              ref={props.track(() => [
                [4.7, { translate: n % 2 ? "-22em 0" : "-6em 0" }, "linear"],
                [9.4, { translate: n % 2 ? "-6em 0" : "-22em 0" }],
              ])}
              class="flex gap-[1.2em]"
            >
              <For each={row(n)}>{(job) => <FilmChip job={job} />}</For>
            </div>
          )}
        </For>
      </div>
      <div class="absolute inset-x-0 bottom-0 h-[13em] bg-linear-to-t from-brand via-brand/90 via-45%" />
      <FilmCaption track={props.track} from={5.6} to={7.5}>
        {t("HOME.FILM.WALL")}
      </FilmCaption>
      <div
        ref={props.track(() => [
          [7.2, { opacity: 0 }],
          [7.6, { opacity: 1 }],
        ])}
        class="absolute inset-0 bg-[#004d33]/70 opacity-0"
      />
    </div>
  );
}

/** The picked jobs become the list, each with its pay, the pointer applies to one. */
export function ListScene(props: Scene) {
  return (
    <>
      <div
        ref={props.track(() => shown(8.6, 14, 0.4))}
        class="absolute inset-0 bg-film"
      />
      <For each={PICKS}>
        {(pick, i) => (
          <Show when={props.jobs[i()]}>
            {(job) => (
              <div
                ref={props.track(() => [
                  [
                    7.4 + i() * 0.12,
                    { opacity: 0, translate: pick.from, scale: 1 },
                  ],
                  [
                    7.7 + i() * 0.12,
                    { opacity: 1, translate: pick.from, scale: 1.12 },
                  ],
                  [
                    8.5 + i() * 0.1,
                    { opacity: 1, translate: pick.from, scale: 1.12 },
                    "cubic-bezier(0.7, 0, 0.2, 1)",
                  ],
                  [
                    9.2 + i() * 0.1,
                    { opacity: 1, translate: pick.to, scale: 1.5 },
                  ],
                  [
                    9.5 + i() * 0.1,
                    { opacity: 0, translate: pick.to, scale: 1.5 },
                  ],
                ])}
                class="absolute top-0 left-0 origin-top-left opacity-0 drop-shadow-xl"
              >
                <FilmChip job={job()} />
              </div>
            )}
          </Show>
        )}
      </For>
      <div
        ref={props.track(() => [
          [9.1, { opacity: 0 }],
          [9.2, { opacity: 1 }],
          [13.7, { opacity: 1 }],
          [14, { opacity: 0 }],
        ])}
        class="absolute inset-0"
      >
        <div
          ref={props.track(() => zoom(11.4, 12.2, 1.75))}
          class="absolute inset-0 flex origin-[72%_56%] flex-col items-center justify-center gap-[0.8em]"
        >
          <For each={props.jobs.slice(0, 3)}>
            {(job, i) => (
              <div
                ref={props.track(() => [
                  [9.15 + i() * 0.1, { opacity: 0 }],
                  [9.5 + i() * 0.1, { opacity: 1 }],
                ])}
              >
                <FilmCard
                  job={job}
                  tile={props.track(() => [
                    [9.6 + i() * 0.18, { clipPath: "inset(0 0 0 100%)" }],
                    [10.1 + i() * 0.18, { clipPath: "inset(0 0 0 0%)" }],
                  ])}
                  amount={props.track(() => [
                    [
                      9.9 + i() * 0.18,
                      { translate: "0 1.5em" },
                      "cubic-bezier(0.2, 0.9, 0.2, 1)",
                    ],
                    [10.6 + i() * 0.18, { translate: "0 0" }],
                  ])}
                />
              </div>
            )}
          </For>
        </div>
      </div>
      <FilmCursor
        move={props.track(() =>
          cursor(11.9, 13.2, 13.8, "50em 38em", "35.6em 22.1em"),
        )}
        press={props.track(() => pressed(13.2))}
      />
    </>
  );
}

/** The loop drawn below as points: how far along, x and y in em, and where the nose points. */
const FLIGHT: [part: number, x: number, y: number, turn: number][] = [
  [0.0, 28.0, 17.0, 47],
  [0.066, 30.2, 19.4, 38],
  [0.12, 32.6, 20.5, 16],
  [0.166, 34.8, 20.7, -8],
  [0.206, 36.6, 19.9, -38],
  [0.243, 37.7, 18.5, -75],
  [0.285, 37.6, 16.4, -105],
  [0.325, 36.6, 14.7, -134],
  [0.356, 35.3, 14.0, -169],
  [0.382, 34.0, 14.1, -206],
  [0.407, 33.2, 15.0, -248],
  [0.436, 33.1, 16.4, -288],
  [0.478, 34.2, 18.2, -319],
  [0.534, 36.6, 19.5, -347],
  [0.601, 39.9, 19.5, -370],
  [0.682, 43.7, 18.2, -386],
  [0.777, 47.6, 15.8, -399],
  [0.883, 51.2, 12.1, -412],
  [1.0, 54.2, 7.2, -419],
];
const TAKEOFF = 18.3;
const LANDING = 19.3;

/** The agent fills in the form, the pointer approves it and it flies off. */
export function FormScene(props: Scene) {
  const t = useT();
  const locale = useLocale();
  const job = () => props.jobs[1];
  const wish = () => {
    const pay = job()?.pay;
    const amount = pay?.max ?? pay?.min;
    if (amount == null || !pay?.currency) return money(62000, "EUR", locale());
    const figure = money(amount, pay.currency, locale());
    return pay.period
      ? `${figure} ${t("PAY.PER", { period: t(PERIOD_LABELS[pay.period]) })}`
      : figure;
  };
  const value = (field: (typeof FILM_FORM)[number]) =>
    field.id === "pay"
      ? wish()
      : field.id === "start"
        ? formatDay("2027-03-01", locale())
        : t(field.value);
  return (
    <div
      ref={props.track(() => shown(13.6, 19.8))}
      class="absolute inset-0 bg-film opacity-0"
    >
      <div
        ref={props.track(() => [
          [13.6, { translate: "0 3em", scale: 1, opacity: 1 }],
          [14.2, { translate: "0 0", scale: 1, opacity: 1 }],
          [18, { translate: "0 0", scale: 1, opacity: 1 }, "ease-in"],
          [18.5, { translate: "0 -2em", scale: 0.12, opacity: 0 }],
        ])}
        class="absolute top-[1.6em] left-[11em] w-[42em] rounded-[1.4em] bg-white p-[1.6em] shadow-[0_1em_4em_rgb(0_0_0/0.06)]"
      >
        <div class="flex items-center gap-[1em] border-b border-black/8 pb-[1em]">
          <Show when={job()}>
            {(at) => (
              <>
                <FilmLogo job={at()} class="size-[3.2em]" />
                <div class="min-w-0 flex-1">
                  <div class="truncate text-[1.4em]/[1.3] font-semibold">
                    {titles(at(), locale()).shown}
                  </div>
                  <div class="truncate text-[1em] text-black/55">
                    {at().company}
                  </div>
                </div>
              </>
            )}
          </Show>
        </div>
        <div class="mt-[1em] grid grid-cols-2 gap-x-[1.6em] gap-y-[0.7em]">
          <For each={FILM_FORM}>
            {(field, i) => (
              <div class={field.wide ? "col-span-2" : ""}>
                <div class="text-[0.95em] text-black/50">{t(field.label)}</div>
                <div class="mt-[0.2em] flex h-[2.6em] items-center justify-between rounded-[0.6em] bg-panel px-[0.9em]">
                  <span
                    ref={props.track(() => [
                      [
                        14.5 + i() * 0.42,
                        { clipPath: "inset(0 100% 0 0)" },
                        "steps(14)",
                      ],
                      [14.95 + i() * 0.42, { clipPath: "inset(0 0% 0 0)" }],
                    ])}
                  >
                    <span class="text-[1.15em] font-medium">
                      {value(field)}
                    </span>
                  </span>
                  <span
                    ref={props.track(() => [
                      [14.95 + i() * 0.42, { scale: 0 }],
                      [15.15 + i() * 0.42, { scale: 1 }],
                    ])}
                    class="icon-[lucide--circle-check-big] size-[1.3em] text-leaf"
                  />
                </div>
              </div>
            )}
          </For>
        </div>
        <div class="mt-[1.2em] flex gap-[0.8em]">
          <div
            ref={props.track(() => pressed(17.8))}
            class="grid h-[3.2em] flex-1 place-items-center rounded-[0.7em] bg-leaf text-white"
          >
            <span class="text-[1.2em] font-semibold">
              {t("HOME.FILM.SEND")}
            </span>
          </div>
          <div class="grid h-[3.2em] w-[10em] place-items-center rounded-[0.7em] ring-1 ring-black/20 ring-inset">
            <span class="text-[1.2em] font-medium">
              {t("HOME.FILM.DECLINE")}
            </span>
          </div>
        </div>
      </div>
      <FilmCaption track={props.track} from={14.4} to={18.2}>
        {t("HOME.FILM.FORM")}
      </FilmCaption>
      <FilmCursor
        move={props.track(() =>
          cursor(16.6, 17.8, 18.2, "50em 38em", "36.2em 25.6em"),
        )}
        press={props.track(() => pressed(17.8))}
      />
      <svg
        viewBox="0 0 640 360"
        class="absolute inset-0 size-full"
        aria-hidden="true"
      >
        <path
          ref={props.track(() => [
            [TAKEOFF - 0.05, { strokeDashoffset: 1, opacity: 0 }],
            [TAKEOFF, { strokeDashoffset: 1, opacity: 1 }, "linear"],
            [LANDING, { strokeDashoffset: 0, opacity: 1 }],
            [19.6, { strokeDashoffset: 0, opacity: 0 }],
          ])}
          pathLength={1}
          d="M300 190c40 60 110 40 96-6s-70-20-34 18 150 0 200-110"
          fill="none"
          stroke="var(--color-leaf)"
          stroke-width="3"
          stroke-linecap="round"
          stroke-dasharray="1"
          class="opacity-0"
        />
      </svg>
      <div
        ref={props.track(() => [
          [TAKEOFF - 0.1, { opacity: 0 }],
          ...FLIGHT.map(([part, x, y, turn]): Frame => [
            TAKEOFF + part * (LANDING - TAKEOFF),
            { opacity: 1, translate: `${x}em ${y}em`, rotate: `${turn}deg` },
            "linear",
          ]),
          [LANDING + 0.3, { opacity: 0 }],
        ])}
        class="absolute top-0 left-0 opacity-0"
      >
        <span class="icon-[lucide--send] block size-[4em] rotate-45 text-black" />
      </div>
    </div>
  );
}

/** The sent application moves on in the tracker. */
export function TrackScene(props: Scene) {
  const t = useT();
  const locale = useLocale();
  const steps = [19.8, 21.2, 22.7, 24.9];
  return (
    <div
      ref={props.track(() => shown(19.4, 25))}
      class="absolute inset-0 bg-film opacity-0"
    >
      <div
        ref={props.track(() => [
          [19.4, { translate: "0 3em" }],
          [20, { translate: "0 0" }],
        ])}
        class="absolute top-[3em] left-[9em] flex w-[46em] flex-col gap-[1em] rounded-[1.4em] bg-white p-[2em] shadow-[0_1em_4em_rgb(0_0_0/0.06)]"
      >
        <div class="text-[1.7em]/[1.2] font-semibold">
          {t("HOME.FILM.TRACK_TITLE")}
        </div>
        <For each={[props.jobs[1], props.jobs[4], props.jobs[5]]}>
          {(job, i) => (
            <Show when={job}>
              {(at) => (
                <div
                  ref={props.track(() => [
                    [19.8 + i() * 0.2, { opacity: 0, translate: "0 1em" }],
                    [20.2 + i() * 0.2, { opacity: 1, translate: "0 0" }],
                  ])}
                  class={[
                    "flex items-center gap-[1em] rounded-[0.9em] p-[1em]",
                    i() ? "bg-black/3" : "bg-panel ring-1 ring-leaf/40",
                  ]}
                >
                  <FilmLogo job={at()} class="size-[3.4em]" />
                  <div class="min-w-0 flex-1">
                    <div class="truncate text-[1.25em]/[1.3] font-semibold">
                      {titles(at(), locale()).shown}
                    </div>
                    <div class="truncate text-[0.95em] text-black/55">
                      {at().company}
                    </div>
                  </div>
                  <div class="relative h-[2.4em] w-[10em]">
                    <For each={i() ? FILM_STATUSES.slice(0, 1) : FILM_STATUSES}>
                      {(status, n) => (
                        <div
                          ref={props.track(() =>
                            i()
                              ? [[0, { opacity: 1 }]]
                              : [
                                  [
                                    (steps[n()] ?? 0) - 0.01,
                                    { opacity: 0, scale: 0.8 },
                                  ],
                                  [
                                    (steps[n()] ?? 0) + 0.25,
                                    { opacity: 1, scale: 1 },
                                  ],
                                  [
                                    (steps[n() + 1] ?? 0) - 0.05,
                                    { opacity: 1, scale: 1 },
                                  ],
                                  [
                                    steps[n() + 1] ?? 0,
                                    { opacity: 0, scale: 1 },
                                  ],
                                ],
                          )}
                          class={[
                            "absolute inset-0 grid place-items-center rounded-full",
                            status.class,
                          ]}
                        >
                          <span class="text-[1.05em] font-semibold">
                            {t(STATUS_LABELS[status.id])}
                          </span>
                        </div>
                      )}
                    </For>
                    <For each={i() ? [] : [-60, -20, 20, 60]}>
                      {(angle) => (
                        <span
                          ref={props.track(() => [
                            [22.7, { opacity: 0, scale: "1 0" }],
                            [22.95, { opacity: 1, scale: "1 1" }],
                            [23.4, { opacity: 0, scale: "1 1" }],
                          ])}
                          class="absolute top-[-1.9em] left-1/2 h-[1.4em] w-[0.3em] origin-[50%_300%] rounded-full bg-leaf opacity-0"
                          style={{ rotate: `${angle}deg` }}
                        />
                      )}
                    </For>
                  </div>
                </div>
              )}
            </Show>
          )}
        </For>
      </div>
      <FilmCaption track={props.track} from={20.4} to={24.8}>
        {t("HOME.F3_TITLE")}
      </FilmCaption>
    </div>
  );
}
