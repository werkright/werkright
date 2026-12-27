import { For, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { ago } from "@/lib/utils/format";
import type { AdminMissing, AdminReport } from "@/openapi";

/** Forms that failed for a user, and sites users wanted to apply on that have no form of ours. */
export function FormLists(props: {
  reports: AdminReport[];
  missing: AdminMissing[];
}) {
  const t = useT();
  const locale = useLocale();
  return (
    <div class="grid gap-6 text-sm md:grid-cols-2">
      <div>
        <h3 class="mb-2 font-medium">{t("ADMIN.REPORTS")}</h3>
        <ul class="flex flex-col gap-3">
          <For
            each={props.reports}
            fallback={
              <li class="text-muted-foreground">{t("ADMIN.NOTHING")}</li>
            }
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
      </div>
      <div>
        <h3 class="mb-2 font-medium">{t("ADMIN.MISSING")}</h3>
        <ul class="flex flex-col gap-2">
          <For
            each={props.missing}
            fallback={
              <li class="text-muted-foreground">{t("ADMIN.NOTHING")}</li>
            }
          >
            {(site) => (
              <li class="flex justify-between gap-3">
                <span class="font-medium">{site.site}</span>
                <span class="text-muted-foreground">
                  {t("ADMIN.ASKED", {
                    n: site.asked,
                    ago: ago(site.last_at, locale()),
                  })}
                </span>
              </li>
            )}
          </For>
        </ul>
      </div>
    </div>
  );
}
