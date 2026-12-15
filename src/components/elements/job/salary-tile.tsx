import { Show } from "solid-js";
import { useStatedPay } from "../../../hooks/jobs/use-stated-pay";
import { useT } from "../../../i18n";
import type { Job } from "../../../openapi/model";

/** Dark tile on the right of a card, where Jobright shows the match score. Ours leads with pay. */
export function SalaryTile(props: { job: Job }) {
  const t = useT();
  const stated = useStatedPay(() => props.job);
  return (
    <div
      class={[
        "flex items-center justify-between gap-2 rounded-xl bg-linear-to-r from-tile px-4 py-3 text-white sm:flex-col sm:justify-center sm:bg-linear-to-b sm:p-4 sm:text-center",
        stated() ? "to-tile-stated" : "to-tile-pending",
      ]}
    >
      <div class="text-[11px] font-medium tracking-wider text-white/70 uppercase">
        {t("SALARY.TITLE")}
      </div>
      <Show
        when={stated()}
        fallback={
          <>
            <div class="hidden size-16 place-items-center rounded-full border-2 border-dashed border-white/30 text-xl text-white/70 sm:grid">
              ?
            </div>
            <div class="text-sm font-semibold uppercase">
              {t("SALARY.PENDING")}
            </div>
          </>
        }
      >
        {(text) => (
          <>
            <div class="text-lg leading-snug font-semibold text-brand">
              {text()}
            </div>
            <div class="text-[11px] font-medium text-white/70">
              {t("SALARY.STATED")}
            </div>
          </>
        )}
      </Show>
    </div>
  );
}
