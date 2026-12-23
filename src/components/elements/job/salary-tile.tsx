import { payFromText, sourceName } from "@/lib/utils/format";
import { Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import {
  useConvertedPay,
  useEstimateParts,
  usePayParts,
  useStatedPay,
} from "@/hooks/jobs/use-stated-pay";
import { useT } from "@/i18n";
import type { Job } from "@/openapi";

/** Stands where the pay would, phones leave it out. */
function UnknownPay() {
  return (
    <span class="hidden size-20 place-items-center rounded-full border-4 border-white/10 text-[26px] sm:grid">
      ?
    </span>
  );
}

/** Jobright's dark match panel on the right of a card, holding the stated pay, else our estimate, instead of a score. */
export function SalaryTile(props: { job: Job }) {
  const t = useT();
  const parts = usePayParts(() => props.job);
  const text = useStatedPay(() => props.job);
  const estimate = useEstimateParts(() => props.job);
  const converted = useConvertedPay(() => props.job);
  return (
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
            <Show when={estimate()} fallback={<UnknownPay />}>
              {(range) => (
                <span class="flex flex-col leading-tight">
                  <span class="text-xl font-semibold text-brand tabular-nums">
                    {range().low}
                  </span>
                  <span class="text-[13px] font-medium text-white/80 tabular-nums">
                    {t("PAY.TO")} {range().high}
                  </span>
                </span>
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
                <span class="flex flex-col leading-tight">
                  <span class="text-xl font-semibold text-brand tabular-nums">
                    {pay().low}
                  </span>
                  <Show
                    when={pay().high}
                    fallback={
                      <Show when={pay().period}>
                        {(period) => (
                          <span class="text-[13px] font-medium text-white/80">
                            {period()}
                          </span>
                        )}
                      </Show>
                    }
                  >
                    {(high) => (
                      <span class="text-[13px] font-medium text-white/80 tabular-nums">
                        {t("PAY.TO")} {high()}
                      </span>
                    )}
                  </Show>
                </span>
              )}
            </Show>
          )}
        </Show>
      </div>
      <div class="order-first w-full text-sm/5.5 font-semibold uppercase sm:order-0 sm:mt-3">
        {text()
          ? t("SALARY.TITLE")
          : estimate()
            ? t(estimate()?.day ? "SALARY.ESTIMATED_DAY" : "SALARY.ESTIMATED")
            : t("SALARY.NONE")}
      </div>
      <div class="my-3 hidden h-px w-full bg-white/15 sm:block" />
      <ul class="flex w-full flex-col gap-1 text-left text-[11px]/4 font-medium text-white/80 sm:text-white">
        <Show
          when={text()}
          fallback={
            <Show when={estimate()} fallback={<li>{t("SALARY.PENDING")}</li>}>
              <li class="flex items-start gap-1">
                <span
                  class="mt-0.5 icon-[lucide--sparkles] size-3 shrink-0"
                  aria-hidden="true"
                />
                {t("SALARY.ESTIMATE_BY", { app: env.VITE_APP_NAME })}
              </li>
              <li class="flex items-start gap-1">
                <span
                  class="mt-0.5 icon-[lucide--check] size-3 shrink-0"
                  aria-hidden="true"
                />
                {t(
                  estimate()?.day ? "SALARY.PER_DAY" : "SALARY.FULL_TIME_YEAR",
                )}
              </li>
            </Show>
          }
        >
          <li class="flex items-start gap-1">
            <span
              class="mt-0.5 icon-[lucide--check] size-3 shrink-0"
              aria-hidden="true"
            />
            {props.job.pay_elsewhere
              ? t("SALARY.STATED_ON", {
                  source: sourceName(props.job.pay_elsewhere.source),
                })
              : t(
                  payFromText(props.job.pay)
                    ? "SALARY.FROM_TEXT"
                    : "SALARY.STATED",
                )}
          </li>
          <Show when={parts()?.period}>
            {(period) => (
              <li class="flex items-start gap-1">
                <span
                  class="mt-0.5 icon-[lucide--check] size-3 shrink-0"
                  aria-hidden="true"
                />
                {period()}
              </li>
            )}
          </Show>
        </Show>
        <Show when={parts()?.yearly}>
          {(yearly) => (
            <li class="flex items-start gap-1">
              <span
                class="mt-0.5 icon-[lucide--calendar] size-3 shrink-0"
                aria-hidden="true"
              />
              {yearly()}
            </li>
          )}
        </Show>
        <Show when={converted()}>
          {(about) => (
            <li class="flex items-start gap-1">
              <span
                class="mt-0.5 icon-[lucide--arrow-left-right] size-3 shrink-0"
                aria-hidden="true"
              />
              {about()}
            </li>
          )}
        </Show>
      </ul>
    </div>
  );
}
