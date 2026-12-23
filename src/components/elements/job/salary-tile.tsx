import { payFromText, sourceName } from "@/lib/utils/format";
import { Show, type ParentProps } from "solid-js";
import {
  useConvertedPay,
  useEstimateParts,
  usePayParts,
  usePayTitle,
  useStatedPay,
} from "@/hooks/jobs/use-stated-pay";
import { useT } from "@/i18n";
import { PERIOD_LABELS } from "@/lib/config/constants";
import { ContractKind, type Job } from "@/openapi";

function Small(props: ParentProps) {
  return (
    <span class="text-[13px] font-medium text-white/80 tabular-nums">
      {props.children}
    </span>
  );
}

/** The large low end, the high end and the period under it. */
function Figure(props: {
  low: string;
  high: string | null;
  period: string | null;
}) {
  const t = useT();
  return (
    <span class="flex flex-wrap items-baseline gap-x-1.5 leading-tight sm:flex-col sm:items-center">
      <span class="text-xl font-semibold text-brand tabular-nums">
        {props.low}
      </span>
      <Show when={props.high}>
        {(high) => (
          <Small>
            {t("PAY.TO")} {high()}
          </Small>
        )}
      </Show>
      <Show when={props.period}>{(period) => <Small>{period()}</Small>}</Show>
    </span>
  );
}

/** Jobright's dark match panel on the right of a card, holding the stated pay, else our estimate, instead of a score. A quiet line without either. */
export function SalaryTile(props: { job: Job }) {
  const t = useT();
  const title = usePayTitle(() => props.job);
  const parts = usePayParts(() => props.job);
  const text = useStatedPay(() => props.job);
  const estimate = useEstimateParts(() => props.job);
  const converted = useConvertedPay(() => props.job);
  // One conversion at most, a project is never scaled to a year.
  const about = () =>
    converted() ??
    (props.job.contract === ContractKind.freelance ? null : parts()?.yearly);
  return (
    <Show
      when={text() || estimate()}
      fallback={
        <div class="flex items-center rounded-xl bg-muted/40 px-4 py-2.5 text-[13px] text-muted-foreground sm:h-full sm:justify-center sm:text-center">
          {title()}
        </div>
      }
    >
      <div
        class={[
          "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-linear-to-r from-tile px-4 py-3 text-white sm:h-full sm:flex-col sm:flex-nowrap sm:gap-0 sm:bg-linear-to-b sm:pt-5 sm:pb-4 sm:text-center",
          text() ? "to-tile-stated" : "to-tile-pending",
        ]}
      >
        <div class="sm:grid sm:min-h-14 sm:w-full sm:place-items-center">
          <Show
            when={text()}
            fallback={
              <Show when={estimate()}>
                {(range) => (
                  <Figure
                    low={range().low}
                    high={range().high}
                    period={
                      range().day
                        ? t("PAY.PER", { period: t(PERIOD_LABELS.day) })
                        : t("SALARY.FULL_TIME_YEAR")
                    }
                  />
                )}
              </Show>
            }
          >
            {(stated) => (
              <Show
                when={parts()}
                fallback={
                  <span class="line-clamp-3 text-sm font-semibold">
                    {stated()}
                  </span>
                }
              >
                {(pay) => (
                  <Figure
                    low={pay().low}
                    high={pay().high}
                    period={pay().period}
                  />
                )}
              </Show>
            )}
          </Show>
        </div>
        <div class="order-first w-full text-sm/5.5 font-semibold uppercase sm:order-0 sm:mt-3">
          {title()}
        </div>
        <Show when={text() || about()}>
          <div class="my-3 hidden h-px w-full bg-white/15 sm:block" />
          <div class="flex w-full flex-wrap gap-x-3 gap-y-1 text-[11px]/4 font-medium text-white/80 sm:flex-col sm:text-white">
            <Show when={text()}>
              <span>
                {props.job.pay_elsewhere
                  ? t("SALARY.STATED_ON", {
                      source: sourceName(props.job.pay_elsewhere.source, t),
                    })
                  : t(
                      payFromText(props.job.pay)
                        ? "SALARY.FROM_TEXT"
                        : "SALARY.STATED",
                    )}
              </span>
            </Show>
            <Show when={about()}>{(amount) => <span>{amount()}</span>}</Show>
          </div>
        </Show>
      </div>
    </Show>
  );
}
