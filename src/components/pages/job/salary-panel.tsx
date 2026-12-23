import { Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import {
  useEstimateParts,
  usePayParts,
  usePayTitle,
  useStatedPay,
} from "@/hooks/jobs/use-stated-pay";
import { useT } from "@/i18n";
import { PERIOD_LABELS } from "@/lib/config/constants";
import { payFromText, sourceName } from "@/lib/utils/format";
import { ContractKind, type JobDetail } from "@/openapi";

/** Jobright's score panel, a big figure with its label, then a white box of rows, filled with the stated pay (also of another ad of the job), else our estimate. */
export function SalaryPanel(props: { job: JobDetail }) {
  const t = useT();
  const text = useStatedPay(() => props.job);
  const title = usePayTitle(() => props.job);
  const freelance = () => props.job.contract === ContractKind.freelance;
  const parts = usePayParts(() => props.job);
  const estimate = useEstimateParts(() => props.job);
  // The stated range, else about our estimate's middle, none when the ad states no amount we could read.
  const figure = () => {
    const pay = parts();
    if (pay)
      return pay.high ? `${pay.low} ${t("PAY.TO")} ${pay.high}` : pay.low;
    const range = estimate();
    return !text() && range ? t("FX.ABOUT", { amount: range.mid }) : undefined;
  };
  // Without an amount one compact block says so, the panel below is for a figure and its rows.
  const empty = () => (
    <div class="flex shrink-0 items-start gap-3 self-start rounded-xl bg-linear-to-r from-info/10 to-brand/10 p-4 text-[13px] xl:w-66">
      <span
        class="mt-0.5 icon-[lucide--banknote] size-5 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <div class="flex flex-col gap-1">
        <p class="font-semibold">{title()}</p>
        <p class="text-muted-foreground">
          {text() ??
            t(
              freelance() ? "SALARY.RATE_PENDING_NOTE" : "SALARY.PENDING_NOTE",
              { app: env.VITE_APP_NAME },
            )}
        </p>
      </div>
    </div>
  );
  return (
    <Show when={figure()} fallback={empty()}>
      <div class="flex shrink-0 flex-col rounded-xl bg-linear-to-r from-info/10 to-brand/10 p-1 xl:w-66 xl:self-start">
        <div class="flex min-h-17 flex-col justify-center gap-0.5 px-3 py-2">
          <span class="text-[13px] font-semibold uppercase">{title()}</span>
          <span class="text-xl/6 font-bold tabular-nums">{figure()}</span>
        </div>
        <div class="flex flex-1 flex-col gap-4 rounded-lg bg-card p-3 text-[13px]">
          <Show
            when={parts()}
            fallback={
              <Show when={estimate()}>
                {(range) => (
                  <>
                    <div class="flex justify-between">
                      <span>{t("DETAIL.PAY_FROM")}</span>
                      <span class="font-semibold tabular-nums">
                        {range().low}
                      </span>
                    </div>
                    <div class="flex justify-between">
                      <span>{t("DETAIL.PAY_TO")}</span>
                      <span class="font-semibold tabular-nums">
                        {range().high}
                      </span>
                    </div>
                    <div class="flex justify-between">
                      <span>{t("DETAIL.PAY_PERIOD")}</span>
                      <span class="font-semibold">
                        {t(range().day ? "PAY.PER" : "SALARY.FULL_TIME_YEAR", {
                          period: t(PERIOD_LABELS.day),
                        })}
                      </span>
                    </div>
                    <p class="text-muted-foreground">
                      {t(
                        range().day
                          ? "SALARY.ESTIMATE_NOTE_DAY"
                          : "SALARY.ESTIMATE_NOTE",
                        { app: env.VITE_APP_NAME },
                      )}
                    </p>
                  </>
                )}
              </Show>
            }
          >
            {(pay) => (
              <>
                <div class="flex justify-between">
                  <span>{t("DETAIL.PAY_PERIOD")}</span>
                  <span class="font-semibold">
                    {pay().period ?? t("DETAIL.PAY_UNKNOWN")}
                  </span>
                </div>
                <Show when={props.job.pay}>
                  {(own) => (
                    <p class="flex items-center gap-1 text-muted-foreground">
                      <span
                        class="icon-[lucide--circle-check] size-4 shrink-0 text-success"
                        aria-hidden="true"
                      />
                      {t(
                        payFromText(own())
                          ? "SALARY.FROM_TEXT"
                          : "SALARY.STATED",
                      )}
                    </p>
                  )}
                </Show>
                <Show when={props.job.pay_elsewhere}>
                  {(other) => (
                    <p class="text-muted-foreground">
                      {t(
                        freelance()
                          ? "SALARY.RATE_ELSEWHERE_NOTE"
                          : "SALARY.ELSEWHERE_NOTE",
                        { source: sourceName(other().source, t) },
                      )}
                    </p>
                  )}
                </Show>
              </>
            )}
          </Show>
        </div>
      </div>
    </Show>
  );
}
