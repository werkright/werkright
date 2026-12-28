import { For, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { isGap, share } from "@/lib/utils/admin";
import type { AdminCoverage } from "@/openapi";
import { SourceName } from "./source-name";

/** Each site's own number of jobs beside ours, the biggest gap first. */
export function CoverageList(props: { rows: AdminCoverage[]; first?: number }) {
  const t = useT();
  const locale = useLocale();
  const number = (n: number) => n.toLocaleString(locale());
  const rows = () =>
    props.rows
      .toSorted((a, b) => share(a) - share(b))
      .slice(0, props.first ?? props.rows.length);
  return (
    <Show
      when={rows().length > 0}
      fallback={
        <p class="text-sm text-muted-foreground">{t("ADMIN.NO_COVERAGE")}</p>
      }
    >
      <ul class="flex flex-col gap-3.5">
        <For each={rows()}>
          {(row) => (
            <li>
              <div class="flex items-center justify-between gap-3">
                <SourceName source={row.source} country={row.countries} />
                <span class="flex shrink-0 items-baseline gap-3 tabular-nums">
                  <span class="text-[13px] text-muted-foreground">
                    {t("ADMIN.OF", {
                      ours: number(row.ours),
                      site: number(row.site),
                    })}
                  </span>
                  <span
                    class={[
                      "w-12 text-right font-semibold",
                      isGap(row) && "text-destructive",
                    ]}
                  >
                    {Math.round(share(row) * 100)} %
                  </span>
                </span>
              </div>
              <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  class={[
                    "h-full rounded-full",
                    isGap(row) ? "bg-destructive" : "bg-leaf",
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
