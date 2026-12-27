import { For, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { sourceName } from "@/lib/utils/format";
import type { AdminCoverage } from "@/openapi";

/** Below this share of a site's own number something is missing, as in the weekly mail. */
const ENOUGH = 0.9;
const share = (row: AdminCoverage) => row.ours / Math.max(1, row.site);

/** Each site's own number of jobs beside ours, the biggest gap first. */
export function CoverageList(props: { rows: AdminCoverage[] }) {
  const t = useT();
  const locale = useLocale();
  const rows = () => props.rows.toSorted((a, b) => share(a) - share(b));
  return (
    <Show
      when={rows().length > 0}
      fallback={
        <p class="text-sm text-muted-foreground">{t("ADMIN.NO_COVERAGE")}</p>
      }
    >
      <ul class="flex flex-col gap-3 text-sm">
        <For each={rows()}>
          {(row) => (
            <li>
              <div class="flex justify-between gap-3">
                <span class="min-w-0 truncate">
                  {sourceName(row.source, t)} {row.countries}
                </span>
                <span class="shrink-0 text-muted-foreground">
                  {t("ADMIN.OF", {
                    ours: row.ours.toLocaleString(locale()),
                    site: row.site.toLocaleString(locale()),
                  })}
                  <span
                    class={[
                      "ml-2 inline-block w-12 text-right font-semibold",
                      share(row) < ENOUGH
                        ? "text-destructive"
                        : "text-foreground",
                    ]}
                  >
                    {Math.round(share(row) * 100)} %
                  </span>
                </span>
              </div>
              <div class="mt-1 h-1.5 rounded-full bg-muted">
                <div
                  class={[
                    "h-full rounded-full",
                    share(row) < ENOUGH ? "bg-destructive" : "bg-leaf",
                  ]}
                  style={{ width: `${Math.min(1, share(row)) * 100}%` }}
                />
              </div>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}
