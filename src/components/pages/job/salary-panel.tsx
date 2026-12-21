import { Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import {
  useEstimateParts,
  usePayParts,
  useStatedPay,
} from "@/hooks/jobs/use-stated-pay";
import { useT } from "@/i18n";
import type { JobDetail } from "@/openapi";

/** Jobright's score panel, a big figure with its label, then a white box of rows, filled with the stated pay, else our estimate. */
export function SalaryPanel(props: { job: JobDetail }) {
  const t = useT();
  const text = useStatedPay(() => props.job);
  const parts = usePayParts(() => props.job);
  const estimate = useEstimateParts(() => props.job);
  // The stated low end, else our estimate's middle, none when the ad states no amount we could read.
  const figure = () => parts()?.low ?? (text() ? undefined : estimate()?.mid);
  return (
    <div
      class={[
        "flex shrink-0 flex-col rounded-xl bg-linear-to-r from-info/10 to-brand/10 p-1 lg:w-66",
        figure() ? "lg:min-h-45" : "self-start",
      ]}
    >
      <div class="flex min-h-17 items-center justify-between gap-2 px-2">
        <Show
          when={figure()}
          fallback={
            <span
              class="icon-[lucide--banknote] size-6 text-muted-foreground"
              aria-hidden="true"
            />
          }
        >
          {(amount) => (
            <span class="text-2xl font-bold tabular-nums">{amount()}</span>
          )}
        </Show>
        <span class="text-right text-[13px] font-semibold uppercase">
          {text()
            ? t("SALARY.TITLE")
            : estimate()
              ? t(estimate()?.day ? "SALARY.ESTIMATED_DAY" : "SALARY.ESTIMATED")
              : t("SALARY.NONE")}
        </span>
      </div>
      <div
        class={[
          "flex flex-col gap-4 rounded-lg bg-card p-3 text-[13px]",
          figure() && "flex-1",
        ]}
      >
        <Show
          when={parts()}
          fallback={
            <Show
              when={!text() && estimate()}
              fallback={
                <p class="text-muted-foreground">
                  {text() ??
                    t("SALARY.PENDING_NOTE", { app: env.VITE_APP_NAME })}
                </p>
              }
            >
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
                <span class="font-semibold tabular-nums">{pay().low}</span>
              </div>
              <div class="flex justify-between">
                <span>{t("DETAIL.PAY_TO")}</span>
                <span class="font-semibold tabular-nums">
                  {pay().high ?? pay().low}
                </span>
              </div>
              <div class="flex justify-between">
                <span>{t("DETAIL.PAY_PERIOD")}</span>
                <span class="font-semibold">
                  {pay().period ?? t("DETAIL.PAY_UNKNOWN")}
                </span>
              </div>
            </>
          )}
        </Show>
      </div>
    </div>
  );
}
