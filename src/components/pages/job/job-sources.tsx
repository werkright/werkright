import { For, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import { PERIOD_LABELS } from "@/lib/config/constants";
import { formatDay, payRange, sourceName } from "@/lib/utils/format";
import type { JobDetail } from "@/openapi";
import { jobParam, jobPath } from "@/lib/utils/slug";

/** Every source's ad of this job, the main listing first. A row opens that source's ad on this page, its button the source itself. Hidden when only one source lists it. */
export function JobSources(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  return (
    <Show when={props.job.sources.length > 1}>
      <section class="flex flex-col gap-3">
        <h2 class="text-base font-semibold">{t("DETAIL.APPLY_VIA")}</h2>
        <p class="text-sm text-muted-foreground">
          {t("DETAIL.APPLY_VIA_NOTE", { n: props.job.sources_total })}
        </p>
        <ul class="flex flex-col divide-y divide-border rounded-xl bg-surface">
          <For each={props.job.sources}>
            {(s) => (
              <li
                class="flex items-center gap-3 p-3 data-current:bg-muted"
                data-current={s.id === props.job.id ? "" : undefined}
              >
                <a
                  // The group's ads share the job's title, the page of an ad whose own title differs redirects to it.
                  href={href(jobPath(props.job), {
                    id: jobParam({ id: s.id, title: props.job.title }),
                  })}
                  aria-current={s.id === props.job.id ? "page" : undefined}
                  class="flex min-w-0 flex-1 items-center gap-3 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <img
                    src={`/providers/${s.source}.svg`}
                    alt=""
                    class="size-8 shrink-0 rounded-md bg-white object-contain p-1 ring-1 ring-border"
                  />
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-2 text-sm font-medium">
                      {sourceName(s.source)}
                      <Show when={s.lead}>
                        <Badge variant="mint" size="tag">
                          {t("DETAIL.LEAD_SOURCE")}
                        </Badge>
                      </Show>
                      <Show when={s.id === props.job.id}>
                        <Badge variant="outline" size="tag">
                          {t("DETAIL.SHOWN_SOURCE")}
                        </Badge>
                      </Show>
                    </div>
                    <div class="truncate text-xs text-muted-foreground">
                      {[
                        s.locations[0],
                        s.posted_at && formatDay(s.posted_at, locale()),
                        payRange(s.pay, locale(), {
                          to: t("PAY.TO"),
                          from: (amount) => t("PAY.FROM", { amount }),
                          upTo: (amount) => t("PAY.UP_TO", { amount }),
                          per: (period) =>
                            t("PAY.PER", { period: t(PERIOD_LABELS[period]) }),
                        }),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </div>
                  </div>
                </a>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener"
                  class={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                >
                  {t("DETAIL.OPEN_SOURCE")}
                </a>
              </li>
            )}
          </For>
        </ul>
        <Show when={props.job.sources_total > props.job.sources.length}>
          <p class="text-xs text-muted-foreground">
            {t("DETAIL.MORE_ADS", {
              n: props.job.sources_total - props.job.sources.length,
            })}
          </p>
        </Show>
      </section>
    </Show>
  );
}
