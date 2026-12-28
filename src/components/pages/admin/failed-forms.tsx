import { For, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { ago } from "@/lib/utils/format";
import type { AdminReport } from "@/openapi";

/** Forms that failed for a user while applying with the agent. */
export function FailedForms(props: { reports: AdminReport[] }) {
  const t = useT();
  const locale = useLocale();
  return (
    <ul class="flex flex-col gap-3">
      <For
        each={props.reports}
        fallback={<li class="text-muted-foreground">{t("ADMIN.NOTHING")}</li>}
      >
        {(report) => (
          <li>
            <div class="flex justify-between gap-3">
              <span class="font-medium">
                {report.site} ({report.flow})
              </span>
              <span class="shrink-0 text-muted-foreground">
                {ago(report.created_at, locale())}
              </span>
            </div>
            <Show when={report.message}>
              <div class="line-clamp-3 text-[13px] wrap-anywhere text-muted-foreground">
                {report.message}
              </div>
            </Show>
          </li>
        )}
      </For>
    </ul>
  );
}
