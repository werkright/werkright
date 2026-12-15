import { useSearchParams, type RouteDefinition } from "@solidjs/router";
import { For, Show, createMemo } from "solid-js";
import JobCard from "../../components/job-card";
import { buttonVariants } from "../../components/ui/button";
import { useLocale, useT, type MessageKey } from "../../i18n";
import { PAGE_SIZE, getJobs } from "../../lib/api";

type Search = { q: string; country: string; page: string };

const countries: { code: string; key: MessageKey }[] = [
  { code: "", key: "FILTER.ALL" },
  { code: "DE", key: "FILTER.DE" },
  { code: "AT", key: "FILTER.AT" },
  { code: "CH", key: "FILTER.CH" },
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
  const [params] = useSearchParams<Search>();
  const page = () => Number(params.page ?? 1) || 1;
  const result = createMemo(() =>
    getJobs(params.q ?? "", params.country ?? "", page()),
  );
  const link = (over: Partial<Search>) => {
    const next = new URLSearchParams();
    const merged = {
      q: params.q ?? "",
      country: params.country ?? "",
      page: String(page()),
      ...over,
    };
    for (const [k, v] of Object.entries(merged))
      if (v && !(k === "page" && v === "1")) next.set(k, v);
    const s = next.toString();
    return s ? `/${locale()}?${s}` : `/${locale()}`;
  };
  return (
    <div class="mx-auto flex max-w-5xl flex-col gap-4">
      <div class="flex flex-wrap items-center gap-1">
        <For each={countries}>
          {(c) => (
            <a
              href={link({ country: c.code, page: "1" })}
              class={buttonVariants(
                (params.country ?? "") === c.code ? "secondary" : "ghost",
                "sm",
              )}
              aria-current={
                (params.country ?? "") === c.code ? "page" : undefined
              }
            >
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
  );
}
