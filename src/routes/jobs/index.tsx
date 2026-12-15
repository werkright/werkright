import { useSearchParams, type RouteDefinition } from "@solidjs/router";
import { For, Show, createMemo } from "solid-js";
import ActivityCard from "../../components/activity-card";
import JobCard from "../../components/job-card";
import { buttonVariants } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { useLocale, useT, type MessageKey } from "../../i18n";
import { useHref } from "../../i18n/routing";
import { PAGE_SIZE, getJobs } from "../../lib/api";

type Search = { q: string; country: string; page: string };

const countries: { code: string; key: MessageKey; icon: string }[] = [
  { code: "", key: "FILTER.ALL", icon: "icon-[lucide--globe]" },
  { code: "DE", key: "FILTER.DE", icon: "icon-[flag--de-4x3]" },
  { code: "AT", key: "FILTER.AT", icon: "icon-[flag--at-4x3]" },
  { code: "CH", key: "FILTER.CH", icon: "icon-[flag--ch-4x3]" },
];

export const route = {
  preload: ({ location }) => {
    const p = new URLSearchParams(location.search);
    void getJobs(
      p.get("q") ?? "",
      p.get("country") ?? "",
      Number(p.get("page") ?? 1) || 1,
    );
  },
} satisfies RouteDefinition;

export default function Jobs() {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const [params] = useSearchParams<Search>();
  const page = () => Number(params.page ?? 1) || 1;
  const result = createMemo(() =>
    getJobs(params.q ?? "", params.country ?? "", page()),
  );
  const link = (over: Partial<Search>) => {
    const next = {
      q: params.q,
      country: params.country,
      page: String(page()),
      ...over,
    };
    return href("/jobs", undefined, {
      ...next,
      page: next.page === "1" ? undefined : next.page,
    });
  };
  return (
    <div class="mx-auto flex max-w-7xl gap-4">
      <div class="flex min-w-0 flex-1 flex-col gap-3">
        <form action={href("/jobs")} method="get" class="relative">
          <span
            class="pointer-events-none absolute top-1/2 left-4 icon-[lucide--search] size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            name="q"
            value={params.q ?? ""}
            placeholder={t("SEARCH.PLACEHOLDER")}
            class="h-11! rounded-full! bg-card! pl-11! text-[15px]!"
          />
          <input type="hidden" name="country" value={params.country ?? ""} />
        </form>
        <div class="flex flex-wrap items-center gap-1">
          <For each={countries}>
            {(c) => (
              <a
                href={link({ country: c.code, page: "1" })}
                class="inline-flex h-8 items-center gap-1.5 rounded-lg bg-card px-2.5 text-[13px] ring-1 ring-foreground/10 hover:bg-muted aria-[current=page]:bg-brand/15 aria-[current=page]:ring-brand/60"
                aria-current={
                  (params.country ?? "") === c.code ? "page" : undefined
                }
              >
                <span
                  class={[c.icon, "h-3 w-4 rounded-xs"]}
                  aria-hidden="true"
                />
                {t(c.key)}
              </a>
            )}
          </For>
          <span class="ml-auto text-sm text-muted-foreground">
            {t("JOBS.COUNT", { n: result().total.toLocaleString(locale()) })}
          </span>
        </div>
        <Show
          when={result().jobs.length}
          fallback={
            <p class="py-16 text-center text-muted-foreground">
              {t("JOBS.EMPTY")}
            </p>
          }
        >
          <For each={result().jobs}>{(job) => <JobCard job={job} />}</For>
        </Show>
        <nav class="flex justify-between py-4 text-sm">
          <Show when={page() > 1} fallback={<span />}>
            <a
              href={link({ page: String(page() - 1) })}
              class={buttonVariants("outline")}
            >
              {t("PAGER.PREV")}
            </a>
          </Show>
          <Show when={page() * PAGE_SIZE < result().total}>
            <a
              href={link({ page: String(page() + 1) })}
              class={buttonVariants("outline")}
            >
              {t("PAGER.NEXT")}
            </a>
          </Show>
        </nav>
      </div>
      <aside class="hidden w-80 shrink-0 xl:block">
        <div class="sticky top-20 flex flex-col gap-4">
          <ActivityCard />
        </div>
      </aside>
    </div>
  );
}
