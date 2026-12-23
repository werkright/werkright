import { env } from "virtual:solid-env/client";
import type { JSX } from "@solidjs/web";
import { For, Match, Show, Switch } from "solid-js";
import { usePayParts } from "@/hooks/jobs/use-stated-pay";
import { useLandingKind } from "@/hooks/ui/use-landing-kind";
import { useLocale, useT } from "@/i18n";
import {
  FILM_FORM,
  LANDING_AD_FACTS,
  LANDING_REPOS,
  LANDING_TRACKED,
  SALARY_KIND_KEYS,
  STATUS_LABELS,
  WORKING_TIME_LABELS,
  type LandingFeature,
} from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";
import { ago, formatDay, money } from "@/lib/utils/format";
import { WorkingTime, type Job, type Page, type Salaries } from "@/openapi";
import { titles } from "@/lib/utils/translation";
import { FilmLogo } from "./film/film-parts";

type Art = { jobs: Job[]; pay: Salaries };

/** The picture of each feature step, drawn from live data. Lengths are in em of the panel, 72.8em wide. */
export function FeatureArt(props: {
  id: LandingFeature;
  jobs: Page;
  pay: Salaries;
}) {
  const art = () => ({ jobs: props.jobs.jobs, pay: props.pay });
  return (
    <div class="@container relative size-full" inert aria-hidden="true">
      <div class="absolute inset-0 overflow-hidden text-left text-[calc(100cqw/72.8)] leading-normal">
        <Switch>
          <Match when={props.id === "jobs"}>
            <JobArt {...art()} />
          </Match>
          <Match when={props.id === "agent"}>
            <AgentArt {...art()} />
          </Match>
          <Match when={props.id === "salaries"}>
            <SalaryArt {...art()} />
          </Match>
          <Match when={props.id === "tracker"}>
            <TrackerArt {...art()} />
          </Match>
          <Match when={props.id === "open"}>
            <OpenArt />
          </Match>
        </Switch>
      </div>
    </div>
  );
}

/** The card behind the card. */
const Behind = (props: { class: string }) => (
  <div class={["absolute rounded-[2em] bg-sprout", props.class]} />
);

const Sheet = (props: { class: string; children: JSX.Element }) => (
  <div
    class={[
      "absolute rounded-[2em] bg-card shadow-[0_1em_4em_rgb(0_0_0/0.05)]",
      props.class,
    ]}
  >
    {props.children}
  </div>
);

function JobHead(props: { job: Job; logo: string }) {
  const locale = useLocale();
  return (
    <div class="flex min-w-0 items-center gap-[1.2em]">
      <FilmLogo job={props.job} class={props.logo} />
      <div class="min-w-0">
        <span class="inline-block rounded-[0.5em] bg-sprout px-[0.7em] py-[0.2em]">
          <span class="block text-[1.1em]/[1.3] font-semibold">
            {ago(props.job.posted_at ?? props.job.first_seen, locale())}
          </span>
        </span>
        <div class="truncate text-[1.9em]/[1.35] font-semibold">
          {titles(props.job, locale()).shown}
        </div>
        <div class="truncate text-[1.3em]/[1.3]">{props.job.company}</div>
      </div>
    </div>
  );
}

function JobArt(props: Art) {
  const t = useT();
  return (
    <Show when={props.jobs[0]}>
      {(job) => {
        const pay = usePayParts(job);
        return (
          <>
            <Behind class="top-[5.6em] left-[16em] h-[52em] w-[34em] -rotate-7" />
            <Sheet class="top-[8.6em] left-[19em] h-[50em] w-[40em] px-[3em] pt-[3em]">
              <div class="pr-[5em]">
                <JobHead job={job()} logo="size-[6.8em]" />
              </div>
              <div class="mt-[2.2em] flex justify-between border-y border-foreground/8 py-[1.8em]">
                <For
                  each={[
                    {
                      icon: "icon-[lucide--map-pin]",
                      text: job().locations[0] ?? "",
                    },
                    {
                      icon: "icon-[lucide--clock]",
                      text: t(
                        WORKING_TIME_LABELS[
                          job().working_time ?? WorkingTime.full_time
                        ],
                      ),
                    },
                    {
                      icon: "icon-[lucide--banknote]",
                      text: pay()?.period ?? t("SALARY.TITLE"),
                    },
                  ]}
                >
                  {(fact) => (
                    <div class="flex w-[10em] flex-col items-center">
                      <span class="grid size-[6.4em] place-items-center rounded-full border-[0.25em] border-leaf">
                        <span class={[fact.icon, "size-[2.8em]"]} />
                      </span>
                      <span class="mt-[0.8em] w-full truncate text-center">
                        <span class="text-[1.15em] font-medium">
                          {fact.text}
                        </span>
                      </span>
                    </div>
                  )}
                </For>
              </div>
              <div class="mt-[1.8em] text-[1.7em] font-medium">
                {t("HOME.ART.FROM_AD")}
              </div>
              <div class="mt-[1em] flex flex-col items-start gap-[0.7em]">
                <For each={LANDING_AD_FACTS}>
                  {(fact, i) => (
                    <div class="flex items-center gap-[0.6em]">
                      <Tick solid={i() === 0}>{t(fact)}</Tick>
                      <span
                        class="h-[3em] rounded-[0.5em] bg-panel"
                        style={{ width: `${[15, 9, 12][i()] ?? 10}em` }}
                      />
                    </div>
                  )}
                </For>
              </div>
            </Sheet>
            <Show when={pay()}>
              {(parts) => (
                <div class="absolute top-[4.6em] left-[52em] flex size-[12em] flex-col items-center justify-center rounded-full bg-leaf text-white">
                  <span class="text-[2em]/[1.2] font-semibold whitespace-nowrap">
                    {parts().low}
                  </span>
                  <span class="text-[1.2em]">
                    {parts().high ? t("HOME.ART.FROM") : parts().period}
                  </span>
                </div>
              )}
            </Show>
          </>
        );
      }}
    </Show>
  );
}

const Tick = (props: { solid: boolean; children: JSX.Element }) => (
  <span
    class={[
      "flex h-[3em] items-center gap-[0.6em] rounded-[0.5em] px-[0.9em]",
      props.solid
        ? "bg-leaf text-white"
        : "text-leaf ring-1 ring-leaf ring-inset",
    ]}
  >
    <span class="icon-[lucide--check] size-[1.4em]" />
    <span class="text-[1.3em] font-medium">{props.children}</span>
  </span>
);

function AgentArt(props: Art) {
  const t = useT();
  return (
    <>
      <Sheet class="top-[8.6em] left-[10.8em] h-[37em] w-[22em] px-[2em] pt-[8em] opacity-70 shadow-none">
        <For each={FILM_FORM}>
          {(field) => (
            <div class="mb-[2em]">
              <div class="text-[1.1em] text-muted-foreground">
                {t(field.label)}
              </div>
              <div class="mt-[0.4em] h-[1.8em] rounded-[0.4em] bg-panel" />
            </div>
          )}
        </For>
      </Sheet>
      <Sheet class="top-[5.2em] left-[25.4em] h-[42em] w-[36.4em] px-[2em] pt-[2em]">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-[0.8em]">
            <span class="grid size-[3em] place-items-center rounded-[0.8em] bg-brand text-brand-foreground">
              <span class="font-display text-[1.9em]/[1] font-bold">
                {env.VITE_APP_NAME.charAt(0)}
              </span>
            </span>
            <span class="text-[1.7em] font-semibold">{env.VITE_APP_NAME}</span>
          </div>
          <span class="icon-[lucide--x] size-[1.8em]" />
        </div>
        <Show when={props.jobs[1]}>
          {(job) => (
            <div class="mt-[2em]">
              <JobHead job={job()} logo="size-[5em]" />
            </div>
          )}
        </Show>
        <div class="mt-[2em] grid h-[4.4em] place-items-center rounded-[0.8em] bg-leaf text-white">
          <span class="text-[1.6em] font-semibold">{t("HOME.FILM.SEND")}</span>
        </div>
        <div class="mt-[2em] text-[1.3em] font-medium">
          {t("HOME.ART.FILLED", { done: 5, all: 5 })}
        </div>
        <div class="mt-[0.8em] h-[0.7em] rounded-full bg-leaf" />
        <div class="mt-[1.6em] grid grid-cols-2 gap-[1em]">
          <For each={FILM_FORM}>
            {(field) => (
              <div class="flex items-center gap-[0.7em]">
                <span class="grid size-[1.7em] place-items-center rounded-full bg-leaf text-white">
                  <span class="icon-[lucide--check] size-[1.1em]" />
                </span>
                <span class="text-[1.3em]">{t(field.label)}</span>
              </div>
            )}
          </For>
        </div>
      </Sheet>
    </>
  );
}

function SalaryArt(props: Art) {
  const t = useT();
  const landing = useLandingKind();
  const locale = useLocale();
  const amount = (n: number) => money(n, props.pay.currency, locale());
  const spread = () =>
    props.pay.range ?? { p10: 0, p25: 25, median: 50, p75: 75, p90: 100 };
  const at = (n: number) =>
    `${((n - spread().p10) / Math.max(1, spread().p90 - spread().p10)) * 100}%`;
  return (
    <>
      <Behind class="top-[16em] left-[12em] h-[18em] w-[8em]" />
      <Behind class="top-[16em] left-[16em] h-[38em] w-[8em]" />
      <Sheet class="top-[7em] left-[19em] h-[42em] w-[41em] px-[3em] pt-[3.2em]">
        <div class="text-[1.3em] font-semibold text-muted-foreground uppercase">
          {t(SALARY_KIND_KEYS[landing.kind()].median)}
        </div>
        <div class="mt-[0.4em]">
          <span class="text-[4.6em]/[1.1] font-bold tracking-tight">
            {props.pay.range ? amount(spread().median) : "€"}
          </span>
        </div>
        <div class="mt-[0.8em] text-[1.3em] text-muted-foreground">
          {t("HOME.ART.ADS", { n: props.pay.count.toLocaleString(locale()) })}
        </div>
        <div class="relative mt-[3.4em] h-[1.6em] rounded-full bg-muted">
          <div
            class="absolute inset-y-0 rounded-full bg-leaf"
            style={{
              left: at(spread().p25),
              right: `calc(100% - ${at(spread().p75)})`,
            }}
          />
          <div
            class="absolute inset-y-[-0.6em] w-[0.5em] -translate-x-1/2 rounded-full bg-foreground"
            style={{ left: at(spread().median) }}
          />
        </div>
        <Show when={props.pay.range}>
          <div class="mt-[2em] flex justify-between">
            <For
              each={[
                { label: t("SALARIES.LOW"), value: spread().p10 },
                { label: t("SALARIES.HIGH"), value: spread().p90 },
              ]}
            >
              {(end) => (
                <div>
                  <div class="text-[1.2em] text-muted-foreground">
                    {end.label}
                  </div>
                  <div class="text-[1.6em] font-semibold">
                    {amount(end.value)}
                  </div>
                </div>
              )}
            </For>
          </div>
        </Show>
      </Sheet>
      <div class="absolute top-[36em] right-[6em] flex flex-col items-end gap-[0.8em]">
        <For
          each={[
            t("HOME.ART.BY_TITLE"),
            t("HOME.ART.BY_COUNTRY"),
            t("HOME.ART.BY_KIND"),
          ]}
        >
          {(pill) => (
            <span class="flex h-[3.6em] items-center gap-[0.7em] rounded-full bg-leaf px-[1.4em] text-white">
              <span class="icon-[lucide--sparkle] size-[1.6em]" />
              <span class="text-[1.5em] font-medium">{pill}</span>
            </span>
          )}
        </For>
      </div>
    </>
  );
}

function TrackerArt(props: Art) {
  const t = useT();
  const locale = useLocale();
  return (
    <>
      <For each={LANDING_TRACKED}>
        {(card, i) => (
          <Show when={props.jobs[i() + 3]}>
            {(job) => (
              <Sheet class={cn("w-[38em] p-[2.2em]", card.place)}>
                <div class="flex items-start justify-between gap-[1em]">
                  <FilmLogo job={job()} class="size-[5em]" />
                  <span class="rounded-[0.5em] bg-sprout px-[0.8em] py-[0.4em]">
                    <span class="text-[1.3em] font-medium">
                      {t(STATUS_LABELS[card.status])}
                    </span>
                  </span>
                </div>
                <div class="mt-[0.9em] truncate text-[1.8em]/[1.3] font-semibold">
                  {titles(job(), locale()).shown}
                </div>
                <div class="truncate text-[1.3em]">{job().company}</div>
                <div class="mt-[1.3em] grid h-[3.8em] place-items-center rounded-[0.6em] bg-leaf text-white">
                  <span class="text-[1.4em] font-semibold">
                    {t(card.note, { date: formatDay(card.day, locale()) })}
                  </span>
                </div>
              </Sheet>
            )}
          </Show>
        )}
      </For>
      <div class="absolute top-[5.4em] left-[10em] flex h-[6.6em] items-center gap-[1em] rounded-[3em] rounded-bl-[0.6em] bg-card px-[2em] shadow-[0_1em_4em_rgb(0_0_0/0.05)]">
        <span class="icon-[lucide--send] size-[2.8em]" />
        <span class="text-[2em] font-medium">
          {t("HOME.ART.ON_THE_WAY", { n: LANDING_TRACKED.length })}
        </span>
      </div>
      <svg
        viewBox="0 0 40 40"
        class="absolute top-[2.6em] left-[43em] size-[4em] text-leaf"
        fill="none"
        stroke="currentColor"
        stroke-width="5"
        stroke-linecap="round"
      >
        <path d="M6 26 4 12M16 22l8-14M22 32l14-6" />
      </svg>
    </>
  );
}

function OpenArt() {
  const t = useT();
  return (
    <>
      <div class="absolute top-[6.4em] left-[15.4em] h-[41em] w-[42em] rounded-[2em] bg-leaf" />
      <Sheet class="top-[6em] left-[14.8em] h-[41em] w-[42em] shadow-none">
        <div class="flex items-center gap-[1em] border-b border-foreground/8 px-[2.4em] py-[1.8em]">
          <span class="icon-[lucide--github] size-[2.8em]" />
          <span class="text-[1.7em] font-semibold">
            {env.VITE_GITHUB_URL.replace(/^https?:\/\//, "")}
          </span>
        </div>
        <div class="flex flex-col gap-[1.2em] p-[2.4em]">
          <For each={LANDING_REPOS}>
            {(repo, i) => (
              <div
                class={[
                  "flex items-center gap-[1em] rounded-[1.4em] bg-panel px-[1.6em] py-[1.1em]",
                  i() % 2 ? "ml-[4em] bg-sprout" : "mr-[4em]",
                ]}
              >
                <span class="icon-[lucide--book-marked] size-[1.8em] shrink-0 text-leaf" />
                <span class="flex-1 truncate text-[1.5em] font-medium">
                  {repo.name}
                </span>
                <span class="text-[1.2em] text-muted-foreground">
                  {repo.license}
                </span>
              </div>
            )}
          </For>
        </div>
        <div class="absolute inset-x-0 bottom-0 flex items-center gap-[1em] border-t border-foreground/8 px-[2.4em] py-[1.6em]">
          <span class="icon-[flag--eu-4x3] h-[2.1em] w-[2.8em] rounded-[0.3em]" />
          <span class="text-[1.5em] font-medium">{t("HOME.ART.HOSTED")}</span>
        </div>
      </Sheet>
    </>
  );
}
