import { For, Show, createSignal } from "solid-js";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n";
import { HEALTH_BADGES } from "@/lib/config/constants";
import { ago, sourceName } from "@/lib/utils/format";
import type { AdminSource } from "@/openapi";

/** The rows shown at first, those that need a look come first from the API. */
const FIRST = 15;

/** Every crawled source with its state, its jobs and its last run. */
export function SourcesTable(props: { sources: AdminSource[] }) {
  const t = useT();
  const locale = useLocale();
  const [all, setAll] = createSignal(false);
  const rows = () => (all() ? props.sources : props.sources.slice(0, FIRST));
  const number = (n: number) => n.toLocaleString(locale());
  return (
    <>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="text-left text-[13px] whitespace-nowrap text-muted-foreground">
            <tr>
              <th class="pb-2 font-normal">{t("ADMIN.SOURCE")}</th>
              <th class="pb-2 pl-4 font-normal">{t("ADMIN.STATE")}</th>
              <th class="pb-2 pl-4 text-right font-normal">
                {t("ADMIN.OPEN")}
              </th>
              <th class="pb-2 pl-4 text-right font-normal">
                {t("ADMIN.SHOWN")}
              </th>
              <th class="pb-2 pl-4 text-right font-normal">
                {t("ADMIN.NEW_DAY")}
              </th>
              <th class="pb-2 pl-4 text-right font-normal">
                {t("ADMIN.NEW_WEEK")}
              </th>
              <th class="pb-2 pl-4 font-normal">{t("ADMIN.LAST_RUN")}</th>
            </tr>
          </thead>
          <tbody>
            <For each={rows()}>
              {(source) => (
                <tr class="border-t border-border align-top tabular-nums">
                  <td class="py-2">
                    <div class="whitespace-nowrap">
                      {sourceName(source.source, t)}
                    </div>
                    <Show when={source.health !== "ok" && source.problem}>
                      {(problem) => (
                        <div class="max-w-md text-[13px] wrap-anywhere text-muted-foreground">
                          {problem()}
                        </div>
                      )}
                    </Show>
                  </td>
                  <td class="py-2 pl-4">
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
                  <td class="py-2 pl-4 text-right">{number(source.open)}</td>
                  <td class="py-2 pl-4 text-right">{number(source.shown)}</td>
                  <td class="py-2 pl-4 text-right">{number(source.new_day)}</td>
                  <td class="py-2 pl-4 text-right">
                    {number(source.new_week)}
                  </td>
                  <td class="py-2 pl-4 whitespace-nowrap">
                    <Show when={source.last_run_at} fallback={t("ADMIN.NEVER")}>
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
      <Show when={!all() && props.sources.length > FIRST}>
        <Button
          variant="outline"
          class="self-start"
          onClick={() => setAll(true)}
        >
          {t("ADMIN.ALL_SOURCES", { n: props.sources.length })}
        </Button>
      </Show>
    </>
  );
}
