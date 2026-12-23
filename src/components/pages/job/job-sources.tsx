import { For, Show, createMemo, createSignal } from "solid-js";
import { useLocale, usePlural, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { Button, buttonVariants } from "@/components/ui/button";
import { ProviderLogo } from "@/components/elements/job/provider-logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import { PERIOD_LABELS } from "@/lib/config/constants";
import { formatDay, payRange, sourceName } from "@/lib/utils/format";
import type { JobDetail, JobSource } from "@/openapi";
import { jobParam, jobPath } from "@/lib/utils/slug";

/** Rows shown before the list is opened up. */
const FIRST_ROWS = 5;

/** Every source's ad of this job, the main listing first. A row opens that source's ad on this page, its button the source itself. Ads nobody could tell apart are one row, hidden when only one is left. */
export function JobSources(props: { job: JobDetail }) {
  const t = useT();
  const plural = usePlural();
  const locale = useLocale();
  const href = useHref();
  const [all, setAll] = createSignal(false);
  const look = (s: JobSource) =>
    JSON.stringify([
      s.source,
      s.locations[0],
      s.posted_at && formatDay(s.posted_at, locale()),
      s.pay,
    ]);
  const rows = createMemo(() => {
    const kept = new Map<string, JobSource>();
    for (const s of props.job.sources)
      if (!kept.has(look(s)) || s.id === props.job.id) kept.set(look(s), s);
    return [...kept.values()];
  });
  const visible = () =>
    all()
      ? rows()
      : rows().filter((s, i) => i < FIRST_ROWS || s.id === props.job.id);
  const oneSource = () => new Set(rows().map((s) => s.source)).size === 1;
  // With one source for all rows the place tells them apart.
  const place = (s: JobSource) => (oneSource() ? s.locations[0] : undefined);
  return (
    <Show when={rows().length > 1}>
      <section class="flex flex-col gap-3">
        <h2 class="text-base font-semibold">{t("DETAIL.APPLY_VIA")}</h2>
        <p class="text-sm text-muted-foreground">
          {t("DETAIL.APPLY_VIA_NOTE", {
            n:
              props.job.sources_total -
              props.job.sources.length +
              rows().length,
          })}
        </p>
        <ul class="flex flex-col divide-y divide-border overflow-hidden rounded-xl bg-surface">
          <For each={visible()}>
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
                  class="flex min-w-0 flex-1 items-center gap-3 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
                >
                  <ProviderLogo
                    source={s.source}
                    class="size-8 shrink-0 rounded-md bg-white object-contain p-1 ring-1 ring-border"
                  />
                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
                      {place(s) ?? sourceName(s.source, t)}
                      <Show when={s.lead}>
                        <Badge variant="mint" size="tag">
                          {t("DETAIL.LEAD_SOURCE")}
                        </Badge>
                      </Show>
                      <Show when={s.id === props.job.id}>
                        <Badge
                          variant="outline"
                          size="tag"
                          class="border-foreground/20"
                        >
                          {t("DETAIL.SHOWN_SOURCE")}
                        </Badge>
                      </Show>
                    </div>
                    <div class="text-xs text-muted-foreground sm:truncate">
                      {[
                        !place(s) && s.locations[0],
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
        <Show when={visible().length < rows().length}>
          <Button
            variant="outline"
            size="sm"
            class="self-start"
            onClick={() => setAll(true)}
          >
            {t(
              props.job.sources_total > props.job.sources.length
                ? "DETAIL.SHOW_MORE"
                : "DETAIL.SHOW_ALL",
              { n: rows().length },
            )}
          </Button>
        </Show>
        <Show
          when={
            visible().length === rows().length &&
            props.job.sources_total > props.job.sources.length
          }
        >
          <p class="text-xs text-muted-foreground">
            {plural(
              "DETAIL.MORE_ADS",
              props.job.sources_total - props.job.sources.length,
            )}
          </p>
        </Show>
      </section>
    </Show>
  );
}
