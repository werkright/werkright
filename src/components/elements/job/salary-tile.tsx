import { Show } from "solid-js";
import { usePayParts, useStatedPay } from "@/hooks/jobs/use-stated-pay";
import { useT } from "@/i18n";
import type { Job } from "@/openapi/model";

/** Jobright's dark match panel on the right of a card, holding the stated pay instead of a score. */
export function SalaryTile(props: { job: Job }) {
  const t = useT();
  const parts = usePayParts(() => props.job);
  const text = useStatedPay(() => props.job);
  return (
    <div
      class={[
        "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-linear-to-r from-tile px-4 py-3 text-white sm:h-full sm:flex-col sm:flex-nowrap sm:gap-0 sm:bg-linear-to-b sm:pt-6 sm:pb-4 sm:text-center",
        text() ? "to-tile-stated" : "to-tile-pending",
      ]}
    >
      <div class="sm:grid sm:h-20 sm:w-full sm:place-items-center">
        <Show
          when={text()}
          fallback={
            <span class="hidden size-20 place-items-center rounded-full border-4 border-white/10 text-[26px] sm:grid">
              ?
            </span>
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
                  <Show when={pay().high}>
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
      <div class="order-first text-sm leading-[22px] font-semibold uppercase sm:order-none sm:mt-3">
        {text() ? t("SALARY.TITLE") : t("SALARY.NONE")}
      </div>
      <div class="my-3 hidden h-px w-full bg-white/15 sm:block" />
      <ul class="flex w-full flex-col gap-1 text-left text-[11px] leading-4 font-medium text-white/80 sm:text-white">
        <Show when={text()} fallback={<li>{t("SALARY.PENDING")}</li>}>
          <li class="flex items-center gap-0.5">
            <span class="icon-[lucide--check] size-3" aria-hidden="true" />
            {t("SALARY.STATED")}
          </li>
          <Show when={parts()?.period}>
            {(period) => (
              <li class="flex items-center gap-0.5">
                <span class="icon-[lucide--check] size-3" aria-hidden="true" />
                {period()}
              </li>
            )}
          </Show>
        </Show>
      </ul>
    </div>
  );
}
