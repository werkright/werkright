import { For, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import { PERIOD_LABELS } from "@/lib/config/constants";
import { formatDay, payRange, sourceName } from "@/lib/utils/format";
import type { JobDetail } from "@/openapi";

/** Every source's ad of this job, so the visitor picks where to apply, the main listing first. Hidden when only one source lists it. */
export function JobSources(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  return (
    <Show when={props.job.sources.length > 1}>
      <section class="flex flex-col gap-3">
        <h2 class="text-base font-semibold">{t("DETAIL.APPLY_VIA")}</h2>
        <p class="text-sm text-muted-foreground">
          {t("DETAIL.APPLY_VIA_NOTE", { n: props.job.sources.length })}
        </p>
        <ul class="flex flex-col divide-y divide-border rounded-xl bg-surface">
          <For each={props.job.sources}>
            {(s) => (
              <li class="flex items-center gap-3 p-3">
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
                  </div>
                  <div class="truncate text-xs text-muted-foreground">
                    {[
                      s.posted_at && formatDay(s.posted_at, locale()),
                      payRange(s.pay, locale(), {
                        to: t("PAY.TO"),
                        per: (period) =>
                          t("PAY.PER", { period: t(PERIOD_LABELS[period]) }),
                      }),
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </div>
                </div>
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
      </section>
    </Show>
  );
}
