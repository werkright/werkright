import { Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import {
  useEstimateParts,
  usePayParts,
  useStatedPay,
} from "@/hooks/jobs/use-stated-pay";
import { useT } from "@/i18n";
import { sourceName } from "@/lib/utils/format";
import type { JobDetail } from "@/openapi";

/** Jobright's score panel, a big figure with its label, then a white box of rows, filled with the stated pay (also of another ad of the job), else our estimate. */
export function SalaryPanel(props: { job: JobDetail }) {
  const t = useT();
  const text = useStatedPay(() => props.job);
  const parts = usePayParts(() => props.job);
  const estimate = useEstimateParts(() => props.job);
  // The stated low end, else our estimate's middle, none when the ad states no amount we could read.
  const figure = () => parts()?.low ?? (text() ? undefined : estimate()?.mid);
  // Without an amount one compact block says so, the panel below is for a figure and its rows.
  const empty = () => (
    <div class="flex shrink-0 items-start gap-3 self-start rounded-xl bg-linear-to-r from-info/10 to-brand/10 p-4 text-[13px] lg:w-66">
      <span
        class="mt-0.5 icon-[lucide--banknote] size-5 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <div class="flex flex-col gap-1">
        <p class="font-semibold">
          {text() ? t("SALARY.TITLE") : t("SALARY.NONE")}
        </p>
        <p class="text-muted-foreground">
          {text() ?? t("SALARY.PENDING_NOTE", { app: env.VITE_APP_NAME })}
        </p>
      </div>
    </div>
  );
  return (
    <Show when={figure()} fallback={empty()}>
      <div class="flex shrink-0 flex-col rounded-xl bg-linear-to-r from-info/10 to-brand/10 p-1 lg:min-h-45 lg:w-66">
        <div class="flex min-h-17 items-center justify-between gap-2 px-2">
          <span class="text-2xl font-bold tabular-nums">{figure()}</span>
          <span class="text-right text-[13px] font-semibold uppercase">
            {text()
              ? t("SALARY.TITLE")
              : estimate()
                ? t(
                    estimate()?.day
                      ? "SALARY.ESTIMATED_DAY"
                      : "SALARY.ESTIMATED",
                  )
                : t("SALARY.NONE")}
          </span>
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
                        {t(
                          range().day
                            ? "SALARY.PER_DAY"
                            : "SALARY.FULL_TIME_YEAR",
                        )}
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
                  <span>{t("DETAIL.PAY_FROM")}</span>
                  <span class="font-semibold tabular-nums">
                    {pay().from ?? t("DETAIL.PAY_UNKNOWN")}
                  </span>
                </div>
                <div class="flex justify-between">
                  <span>{t("DETAIL.PAY_TO")}</span>
                  <span class="font-semibold tabular-nums">
                    {pay().to ?? t("DETAIL.PAY_UNKNOWN")}
                  </span>
                </div>
                <div class="flex justify-between">
                  <span>{t("DETAIL.PAY_PERIOD")}</span>
                  <span class="font-semibold">
                    {pay().period ?? t("DETAIL.PAY_UNKNOWN")}
                  </span>
                </div>
                <Show when={props.job.pay_elsewhere}>
                  {(other) => (
                    <p class="text-muted-foreground">
                      {t("SALARY.ELSEWHERE_NOTE", {
                        source: sourceName(other().source),
                      })}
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
