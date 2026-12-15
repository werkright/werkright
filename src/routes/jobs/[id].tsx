import { Title } from "@solidjs/meta";
import {
  useNavigate,
  type RouteDefinition,
  type RouteProps,
} from "@solidjs/router";
import { Errored, Show, createMemo, onSettled } from "solid-js";
import { env } from "virtual:solid-env/client";
import {
  AppliedButton,
  CompanyTile,
  SaveButton,
  useStatedPay,
  workplaceKey,
} from "../../components/job-parts";
import { Badge } from "../../components/ui/badge";
import { buttonVariants } from "../../components/ui/button";
import { useLocale, useT } from "../../i18n";
import { useHref } from "../../i18n/routing";
import type { JobDetail } from "../../openapi";
import { getJob, getSalaries } from "../../lib/api";
import { ago, isNew, money, sourceName } from "../../lib/format";

export const route = {
  preload: ({ params }) => {
    void getJob(params.id ?? "");
  },
} satisfies RouteDefinition;

const card = "rounded-2xl bg-card ring-1 ring-foreground/10";

/** Jobright's detail layout: action bar, one card with a score panel, tools on the right. */
export default function JobPage(props: RouteProps<"/jobs/:id">) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const navigate = useNavigate();
  const job = createMemo(() => getJob(props.params.id));
  const stated = useStatedPay(job);

  const close = (event: KeyboardEvent) => {
    if (event.key === "Escape") navigate(href("/jobs"));
  };
  onSettled(() => {
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  });

  return (
    <div class="mx-auto flex max-w-7xl gap-4">
      <Title>{`${job().title} · ${env.VITE_APP_NAME}`}</Title>
      <div class="flex min-w-0 flex-1 flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <a
            href={href("/jobs")}
            aria-label={t("DETAIL.CLOSE")}
            title={t("DETAIL.CLOSE")}
            class="flex h-8 items-center gap-2 rounded-lg bg-card px-2 ring-1 ring-foreground/10 hover:bg-muted"
          >
            <span class="icon-[lucide--x] size-4" aria-hidden="true" />
            <kbd class="rounded border px-1 text-[10px] text-muted-foreground">
              ESC
            </kbd>
          </a>
          <Badge variant="brand" class="h-8 rounded-lg px-3 text-[13px]">
            {ago(job().posted_at ?? job().first_seen, locale())}
          </Badge>
          <Show when={isNew(job().posted_at ?? job().first_seen)}>
            <Badge variant="info" class="h-8 rounded-lg px-3 text-[13px]">
              {t("JOB.NEW")}
            </Badge>
          </Show>
          <div class="ml-auto flex items-center gap-2">
            <SaveButton job={job()} />
            <AppliedButton job={job()} />
            <a
              href={job().url}
              target="_blank"
              rel="noopener"
              class={[buttonVariants("brand", "sm"), "px-5"]}
            >
              {t("JOB.APPLY")}
              <span
                class="icon-[lucide--arrow-up-right] size-4"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        <article class={[card, "p-6"]}>
          <div class="flex flex-col gap-6 lg:flex-row">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-3 text-sm">
                <CompanyTile job={job()} size="sm" />
                <span>
                  <span class="font-medium">{job().company}</span>
                  <span class="text-muted-foreground">
                    {" · "}
                    {ago(job().posted_at ?? job().first_seen, locale())}
                  </span>
                </span>
              </div>
              <h2 class="mt-4 text-xl font-bold">{job().title}</h2>
              <dl class="mt-5 grid gap-x-6 gap-y-2 text-[13px] sm:grid-cols-2">
                <div class="flex items-center gap-1.5">
                  <span
                    class="icon-[lucide--map-pin] size-4 shrink-0"
                    aria-hidden="true"
                  />
                  {job().locations.join(" · ") || t("JOB.LOCATION_UNKNOWN")}
                </div>
                <Show when={workplaceKey(job().workplace)}>
                  {(key) => (
                    <div class="flex items-center gap-1.5">
                      <span
                        class="icon-[lucide--house] size-4 shrink-0"
                        aria-hidden="true"
                      />
                      {t(key())}
                    </div>
                  )}
                </Show>
                <Show when={job().employment_type}>
                  {(type) => (
                    <div class="flex items-center gap-1.5">
                      <span
                        class="icon-[lucide--clock] size-4 shrink-0"
                        aria-hidden="true"
                      />
                      {type()}
                    </div>
                  )}
                </Show>
                <div class="flex items-center gap-1.5">
                  <span
                    class="icon-[lucide--database] size-4 shrink-0"
                    aria-hidden="true"
                  />
                  {t("JOB.VIA", { source: sourceName(job().source) })}
                </div>
              </dl>
            </div>
            <div class="rounded-xl bg-linear-to-r from-info/10 to-brand/15 p-1 lg:w-72">
              <div class="flex items-baseline justify-between gap-2 px-3 py-3">
                <span class="text-[13px] font-semibold uppercase">
                  {t("SALARY.TITLE")}
                </span>
                <span class="text-[13px] text-muted-foreground">
                  {stated() ? t("SALARY.STATED") : t("SALARY.PENDING")}
                </span>
              </div>
              <div class="rounded-lg bg-card p-3 text-sm">
                <Show
                  when={stated()}
                  fallback={
                    <p class="text-muted-foreground">
                      {t("SALARY.PENDING_NOTE", { app: env.VITE_APP_NAME })}
                    </p>
                  }
                >
                  {(text) => <p class="text-lg font-semibold">{text()}</p>}
                </Show>
              </div>
            </div>
          </div>

          <hr class="my-6" />
          <h3 class="mb-3 flex items-center gap-2 text-xl font-bold">
            <span
              class="icon-[lucide--file-text] size-6 text-brand"
              aria-hidden="true"
            />
            {t("DETAIL.DESCRIPTION")}
          </h3>
          <Show
            when={job().description}
            fallback={
              <p class="text-muted-foreground">{t("DETAIL.NO_DESCRIPTION")}</p>
            }
          >
            {(text) => (
              <p class="text-[15px] leading-relaxed whitespace-pre-line">
                {text()}
              </p>
            )}
          </Show>
        </article>
      </div>

      <aside class="hidden w-80 shrink-0 xl:block">
        <div class="sticky top-20 flex flex-col gap-3">
          <OriginalCard job={job()} />
          {/* A side widget must not take the page down when its read fails. */}
          <Errored fallback={null}>
            <SimilarPay job={job()} />
          </Errored>
        </div>
      </aside>
    </div>
  );
}

function OriginalCard(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const day = (iso: string) =>
    new Date(iso).toLocaleDateString(locale(), { dateStyle: "medium" });
  return (
    <section class={[card, "flex flex-col gap-3 p-4 text-sm"]}>
      <h2 class="font-semibold">{t("DETAIL.ORIGINAL_TITLE")}</h2>
      <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
        <dt class="text-muted-foreground">{t("DETAIL.SOURCE")}</dt>
        <dd>{sourceName(props.job.source)}</dd>
        <Show when={props.job.posted_at}>
          {(posted) => (
            <>
              <dt class="text-muted-foreground">{t("DETAIL.POSTED")}</dt>
              <dd>{day(posted())}</dd>
            </>
          )}
        </Show>
        <dt class="text-muted-foreground">{t("DETAIL.FIRST_SEEN")}</dt>
        <dd>{day(props.job.first_seen)}</dd>
      </dl>
      <a
        href={props.job.url}
        target="_blank"
        rel="noopener"
        class={[buttonVariants("outline", "sm"), "w-full"]}
      >
        {t("JOB.ORIGINAL")}
        <span class="icon-[lucide--external-link] size-4" aria-hidden="true" />
      </a>
    </section>
  );
}

/** Median stated pay of open jobs whose title shares the first two words. */
function SimilarPay(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const words = () =>
    props.job.title
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word.length > 2)
      .slice(0, 2)
      .join(" ");
  const salaries = createMemo(() =>
    getSalaries(
      words(),
      props.job.countries[0] ?? "",
      props.job.pay?.currency ?? "EUR",
    ),
  );
  return (
    <Show when={salaries().count >= 5 && salaries().median}>
      {(median) => (
        <section class={[card, "flex flex-col gap-1 p-4 text-sm"]}>
          <h2 class="font-semibold">{t("SALARIES.SIMILAR")}</h2>
          <p class="text-2xl font-bold">
            {money(median(), salaries().currency, locale())}
            <span class="ml-1 text-sm font-normal text-muted-foreground">
              {t("SALARIES.PER_YEAR")}
            </span>
          </p>
          <p class="text-xs text-muted-foreground">
            {t("SALARIES.SIMILAR_TEXT", { n: salaries().count })}
          </p>
        </section>
      )}
    </Show>
  );
}
