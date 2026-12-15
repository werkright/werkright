import { Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useStatedPay } from "../../../hooks/jobs/use-stated-pay";
import { useT } from "../../../i18n";
import type { JobDetail } from "../../../openapi/model";

/** Jobright's score panel shape, filled with the stated pay. */
export function SalaryPanel(props: { job: JobDetail }) {
  const t = useT();
  const stated = useStatedPay(() => props.job);
  return (
    <div class="rounded-xl bg-linear-to-r from-info/10 to-brand/15 p-1 lg:w-72">
      <div class="flex items-baseline justify-between gap-2 px-3 py-3">
        <span class="text-[13px] font-semibold uppercase">
          {t("SALARY.TITLE")}
        </span>
        <span class="text-[13px] text-muted-foreground">
          {stated() ? t("SALARY.STATED") : t("SALARY.PENDING")}
        </span>
      </div>
      <div class="rounded-lg bg-card p-3 text-sm">
        <Show
          when={stated()}
          fallback={
            <p class="text-muted-foreground">
              {t("SALARY.PENDING_NOTE", { app: env.VITE_APP_NAME })}
            </p>
          }
        >
          {(text) => <p class="text-lg font-semibold">{text()}</p>}
        </Show>
      </div>
    </div>
  );
}
