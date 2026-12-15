import type { RouteDefinition } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, type ParentProps } from "solid-js";
import JobCard from "../components/job-card";
import SalaryRange from "../components/salary-range";
import { CompanyTile } from "../components/job-parts";
import { useLocale, useT, type MessageKey } from "../i18n";
import { useHref, type StaticPathname } from "../i18n/routing";
import { STATUS_LABELS, type Status } from "../lib/collections";
import { getJobs, getSalaries } from "../lib/api";
import { ago, money } from "../lib/format";

export const route = {
  preload: () => {
    void getJobs("", "", 1);
    void getSalaries("", "", "EUR");
  },
} satisfies RouteDefinition;

const container = "mx-auto w-full max-w-[1200px] px-4";
const pill =
  "inline-flex h-14 min-w-70 items-center justify-center rounded-full bg-foreground px-10 font-semibold whitespace-nowrap text-background hover:bg-foreground/80";

/** Jobright's landing page section by section, with our copy and live numbers. */
export default function Home() {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const jobs = createMemo(() => getJobs("", "", 1));
  const pay = createMemo(() => getSalaries("", "", "EUR"));
  const number = (n: number) => n.toLocaleString(locale());

  return (
    <>
      <section class="bg-hero pb-28">
        <div
          class={[
            container,
            "grid items-center gap-12 pt-14 lg:grid-cols-[640px_1fr]",
          ]}
        >
          <div class="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground">
            <div class="flex h-10 items-center gap-1.5 border-b border-foreground px-4">
              <For each={[0, 1, 2]}>
                {() => <span class="size-2 rounded-full bg-foreground" />}
              </For>
            </div>
            <div class="h-90 overflow-hidden bg-background p-4" inert>
              <div class="flex [zoom:0.62] flex-col gap-3">
                <For each={jobs().jobs.slice(0, 3)}>
                  {(job) => <JobCard job={job} />}
                </For>
              </div>
            </div>
          </div>
          <div class="order-first lg:order-none">
            <p class="font-display text-[46px] leading-12 font-normal">
              {t("HOME.HERO_TOP")}
            </p>
            <p class="font-display text-[60px] leading-[0.95] font-semibold whitespace-nowrap sm:text-[76px]">
              {t("HOME.HERO_MAIN")}
            </p>
            <p class="mt-5 max-w-lg text-lg leading-6">{t("HOME.HERO_TEXT")}</p>
            <a
              href={href("/jobs")}
              class={[pill, "mt-10 text-[22px] uppercase"]}
            >
              {t("HOME.HERO_CTA")}
            </a>
          </div>
        </div>

        <div class={[container, "mt-24 grid gap-12 lg:grid-cols-2"]}>
          <div>
            <div class="flex flex-wrap gap-x-4 gap-y-3">
              <Laurel
                top={t("HOME.BADGE_OPEN_TOP")}
                main={t("HOME.BADGE_OPEN")}
              />
              <Laurel top={t("HOME.BADGE_EU_TOP")} main={t("HOME.BADGE_EU")} />
              <Laurel
                top={t("HOME.BADGE_FREE_TOP")}
                main={t("HOME.BADGE_FREE")}
              />
            </div>
            <h2 class="mt-16 font-display text-[56px] leading-[1.05] font-bold uppercase">
              {t("HOME.RESULTS")}
            </h2>
          </div>
          <div class="flex flex-col gap-6">
            <Stat
              value={number(jobs().total)}
              label={t("HOME.STAT_OPEN")}
              icon="icon-[lucide--briefcase-business]"
            />
            <Stat
              value={number(pay().count)}
              label={t("HOME.STAT_PAY")}
              icon="icon-[lucide--badge-euro]"
            />
            <Stat
              value={money(0, "EUR", locale())}
              label={t("HOME.STAT_FREE")}
              icon="icon-[lucide--circle-check]"
            />
          </div>
        </div>
      </section>

      <section class={[container, "py-24"]}>
        <h2 class="font-display text-[44px] leading-tight uppercase">
          {t("HOME.HUB_LIGHT")}
          <b>{t("HOME.HUB_BOLD")}</b>
        </h2>
        <div class="mt-10 flex items-end gap-6">
          <span
            class="icon-[lucide--briefcase-business] hidden size-24 shrink-0 sm:block"
            aria-hidden="true"
          />
          <dl class="flex flex-1 flex-col">
            <HubRow
              label={t("HOME.HUB_TOTAL")}
              value={`${number(jobs().total)}+`}
            />
            <div class="border-t border-foreground" />
            <HubRow
              label={t("HOME.HUB_PAY")}
              value={`${number(pay().count)}+`}
            />
          </dl>
        </div>
      </section>

      <section
        class="overflow-hidden bg-black py-9 text-white"
        aria-hidden="true"
      >
        <div class="flex w-max animate-marquee gap-16 motion-reduce:animate-none">
          <For each={[...jobs().jobs, ...jobs().jobs]}>
            {(job) => (
              <div class="flex items-center gap-3">
                <CompanyTile job={job} size="sm" />
                <div>
                  <div class="text-[13px] text-white/70">
                    <b class="text-white">{job.company}</b> ·{" "}
                    {ago(job.posted_at ?? job.first_seen, locale())}
                  </div>
                  <div class="max-w-80 truncate text-lg">{job.title}</div>
                </div>
              </div>
            )}
          </For>
        </div>
      </section>

      <section class={[container, "pt-28"]}>
        <h2 class="font-display text-[56px] leading-[0.95] font-bold uppercase sm:text-[88px]">
          {t("HOME.PLATFORM_TOP")}
          <span
            class="ml-4 icon-[lucide--rocket] inline-block size-14 align-top"
            aria-hidden="true"
          />
          <br />
          {t("HOME.PLATFORM_BOTTOM")}
        </h2>
      </section>

      <Feature
        title="HOME.F1_TITLE"
        text="HOME.F1_TEXT"
        cta="HOME.F1_CTA"
        to={{ path: "/jobs" }}
      >
        <div class="flex w-[86%] [zoom:0.7] flex-col gap-3" inert>
          <For each={jobs().jobs.slice(3, 5)}>
            {(job) => <JobCard job={job} />}
          </For>
        </div>
      </Feature>

      <Feature
        title="HOME.F2_TITLE"
        text="HOME.F2_TEXT"
        cta="HOME.F2_CTA"
        to={{ path: "/salaries" }}
      >
        <Show when={pay().count >= 5 && pay().median != null}>
          <div class="w-[84%] rounded-2xl bg-card p-6 shadow-sm">
            <SalaryRange
              p10={pay().p10 ?? 0}
              p25={pay().p25 ?? 0}
              median={pay().median ?? 0}
              p75={pay().p75 ?? 0}
              p90={pay().p90 ?? 0}
              count={pay().count}
              format={(amount) => money(amount, pay().currency, locale())}
            />
          </div>
        </Show>
      </Feature>

      <Feature
        title="HOME.F3_TITLE"
        text="HOME.F3_TEXT"
        cta="HOME.F3_CTA"
        to={{ path: "/applications" }}
      >
        <div class="flex w-[80%] flex-col gap-2">
          <For
            each={jobs()
              .jobs.slice(5, 8)
              .map((job, i): [typeof job, Status] => [
                job,
                (["interviewing", "applied", "offer"] as const)[i] ?? "applied",
              ])}
          >
            {([job, status]) => (
              <div class="flex items-center gap-3 rounded-xl bg-card p-3 shadow-sm">
                <CompanyTile job={job} size="sm" />
                <div class="min-w-0 flex-1">
                  <div class="truncate text-sm font-semibold">{job.title}</div>
                  <div class="truncate text-xs text-muted-foreground">
                    {job.company}
                  </div>
                </div>
                <span class="rounded-md bg-brand/20 px-2 py-1 text-xs font-medium">
                  {t(STATUS_LABELS[status])}
                </span>
              </div>
            )}
          </For>
        </div>
      </Feature>

      <Feature
        title="HOME.F4_TITLE"
        text="HOME.F4_TEXT"
        cta="HOME.F4_CTA"
        to={{ url: "https://github.com/werkright" }}
      >
        <div class="flex w-[70%] flex-col items-center gap-5 rounded-2xl bg-card p-8 text-center shadow-sm">
          <div class="flex items-center gap-4">
            <span
              class="icon-[flag--eu-4x3] h-12 w-16 rounded-md"
              aria-hidden="true"
            />
            <span class="icon-[lucide--github] size-12" aria-hidden="true" />
          </div>
          <div class="font-mono text-sm">AGPL-3.0 · github.com/werkright</div>
        </div>
      </Feature>

      <section
        class={[
          container,
          "flex flex-col items-center gap-4 py-28 text-center",
        ]}
      >
        <div class="font-display text-[64px] leading-none font-bold sm:text-[88px]">
          {number(jobs().total)}+
        </div>
        <p class="text-lg">{t("HOME.CLOSING")}</p>
        <a href={href("/jobs")} class={[pill, "mt-6 text-xl"]}>
          {t("HOME.CLOSING_CTA")}
        </a>
      </section>
    </>
  );
}

function Laurel(props: { top: string; main: string }) {
  return (
    <div class="flex items-center gap-1">
      <span
        class="icon-[lucide--wheat] size-9 -scale-x-100 -rotate-12"
        aria-hidden="true"
      />
      <div class="text-center leading-tight">
        <div class="text-[11px] font-semibold">{props.top}</div>
        <div class="text-base font-extrabold">{props.main}</div>
      </div>
      <span class="icon-[lucide--wheat] size-9 rotate-12" aria-hidden="true" />
    </div>
  );
}

function Stat(props: { value: string; label: string; icon: string }) {
  return (
    <div class="flex items-center gap-4">
      <div>
        <div class="font-display text-[44px] leading-none font-semibold">
          {props.value}
        </div>
        <div class="mt-1 text-base">{props.label}</div>
      </div>
      <div class="mb-6 flex-1 border-t-2 border-dotted border-foreground/60" />
      <span class={[props.icon, "size-10"]} aria-hidden="true" />
    </div>
  );
}

function HubRow(props: { label: string; value: string }) {
  return (
    <div class="flex items-baseline justify-between gap-6 py-4">
      <dt class="font-display text-2xl">{props.label}</dt>
      <dd class="font-display text-[56px] leading-none font-bold sm:text-[64px]">
        {props.value}
      </dd>
    </div>
  );
}

function Feature(
  props: ParentProps<{
    title: MessageKey;
    text: MessageKey;
    cta: MessageKey;
    to: { path: StaticPathname } | { url: string };
  }>,
) {
  const t = useT();
  const href = useHref();
  const link = (): JSX.AnchorHTMLAttributes<HTMLAnchorElement> =>
    "url" in props.to
      ? { href: props.to.url, target: "_blank", rel: "noopener" }
      : { href: href(props.to.path) };
  return (
    <section
      class={[
        container,
        "grid items-center gap-12 py-20 lg:grid-cols-[1fr_728px]",
      ]}
    >
      <div>
        <h3 class="font-display text-[48px] leading-[1.05] font-semibold">
          {t(props.title)}
        </h3>
        <p class="mt-4 max-w-sm text-base leading-6">{t(props.text)}</p>
        <a {...link()} class={[pill, "mt-16 h-12 min-w-64 text-xl"]}>
          {t(props.cta)}
        </a>
      </div>
      <div class="grid h-[546px] place-items-center overflow-hidden rounded-[32px] bg-panel">
        {props.children}
      </div>
    </section>
  );
}
