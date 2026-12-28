import { For, Show, createSignal } from "solid-js";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useLocale, useT } from "@/i18n";
import { ADMIN_SOURCE_COLUMNS, HEALTH_BADGES } from "@/lib/config/constants";
import { ago, sourceName } from "@/lib/utils/format";
import type { AdminSource } from "@/openapi";
import { SourceName } from "./source-name";
import { SourcesToolbar } from "./sources-toolbar";

type Column = (typeof ADMIN_SOURCE_COLUMNS)[number]["id"];

/** Every crawled source with its state, its jobs and its last run, problems first until a column is picked. */
export function SourcesTable(props: { sources: AdminSource[] }) {
  const t = useT();
  const locale = useLocale();
  const [query, setQuery] = createSignal("");
  const [health, setHealth] = createSignal("");
  const [sort, setSort] = createSignal<Column | "">("");
  const number = (n: number) => n.toLocaleString(locale());
  const rows = () => {
    const words = query().trim().toLowerCase();
    const found = props.sources.filter(
      (source) =>
        (!health() || source.health === health()) &&
        `${source.source} ${sourceName(source.source, t)}`
          .toLowerCase()
          .includes(words),
    );
    const column = sort();
    return column ? found.toSorted((a, b) => b[column] - a[column]) : found;
  };
  return (
    <>
      <SourcesToolbar
        sources={props.sources}
        query={query()}
        onQuery={setQuery}
        health={health()}
        onHealth={setHealth}
      />
      <Card variant="flat" class="gap-0 p-0">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-muted text-left text-[13px] whitespace-nowrap text-muted-foreground">
              <tr>
                <th class="py-2.5 pr-3 pl-4 font-normal md:pl-5">
                  {t("ADMIN.SOURCE")}
                </th>
                <th class="px-3 py-2.5 font-normal">{t("ADMIN.STATE")}</th>
                <For each={ADMIN_SOURCE_COLUMNS}>
                  {(column) => (
                    <th
                      class="px-3 py-2.5 text-right font-normal"
                      aria-sort={sort() === column.id ? "descending" : "none"}
                    >
                      <button
                        type="button"
                        class={[
                          "inline-flex cursor-pointer items-center gap-1 hover:text-foreground",
                          sort() === column.id && "text-foreground",
                        ]}
                        onClick={() =>
                          setSort(sort() === column.id ? "" : column.id)
                        }
                      >
                        <span
                          class={[
                            "icon-[lucide--arrow-down] size-3.5",
                            sort() !== column.id && "invisible",
                          ]}
                          aria-hidden="true"
                        />
                        {t(column.key)}
                      </button>
                    </th>
                  )}
                </For>
                <th class="py-2.5 pr-4 pl-3 font-normal md:pr-5">
                  {t("ADMIN.LAST_RUN")}
                </th>
              </tr>
            </thead>
            <tbody>
              <For
                each={rows()}
                fallback={
                  <tr>
                    <td
                      colspan={7}
                      class="px-5 py-10 text-center text-muted-foreground"
                    >
                      {t("ADMIN.NO_SOURCE")}
                    </td>
                  </tr>
                }
              >
                {(source) => (
                  <tr class="border-t border-border align-top tabular-nums hover:bg-accent/50">
                    <td class="min-w-48 py-2.5 pr-3 pl-4 md:pl-5">
                      <SourceName source={source.source} />
                      <Show when={source.health !== "ok" && source.problem}>
                        {(problem) => (
                          <div class="mt-0.5 max-w-md pl-7.5 text-[13px] wrap-anywhere text-muted-foreground">
                            {problem()}
                          </div>
                        )}
                      </Show>
                    </td>
                    <td class="px-3 py-2.5">
                      <Show
                        when={HEALTH_BADGES[source.health]}
                        fallback={source.health}
                      >
                        {(badge) => (
                          <Badge variant={badge().variant}>
                            <span class={badge().icon} aria-hidden="true" />
                            {t(badge().key)}
                          </Badge>
                        )}
                      </Show>
                    </td>
                    <For each={ADMIN_SOURCE_COLUMNS}>
                      {(column) => (
                        <td class="px-3 py-2.5 text-right">
                          {number(source[column.id])}
                        </td>
                      )}
                    </For>
                    <td class="py-2.5 pr-4 pl-3 whitespace-nowrap md:pr-5">
                      <Show
                        when={source.last_run_at}
                        fallback={t("ADMIN.NEVER")}
                      >
                        {(at) => <>{ago(at(), locale())}</>}
                      </Show>
                      <Show when={source.failed_runs > 0}>
                        <div class="text-[13px] text-muted-foreground">
                          {t("ADMIN.FAILED_RUNS", {
                            failed: source.failed_runs,
                            runs: source.runs,
                          })}
                        </div>
                      </Show>
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
