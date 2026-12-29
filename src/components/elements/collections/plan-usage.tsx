import { For, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { USAGE_ROWS } from "@/lib/config/constants";
import { ago } from "@/lib/utils/format";
import type { Usage } from "@/openapi";

/** How much of each limit is used, and when there is room again. */
export function PlanUsage(props: { usage: Usage }) {
  const t = useT();
  const locale = useLocale();
  const number = (n: number) => n.toLocaleString(locale());
  return (
    <ul class="flex flex-col gap-3 text-[13px]/5">
      <For each={USAGE_ROWS}>
        {(row) => {
          const use = () => props.usage[row.id];
          return (
            <Show when={use().max}>
              {(max) => {
                const full = () => use().used >= max();
                return (
                  <li>
                    <div class="flex items-baseline gap-3">
                      <span class="flex-1">{t(row.label)}</span>
                      <span class="font-semibold tabular-nums">
                        {t("PLAN.USED", {
                          n: number(use().used),
                          max: number(max()),
                        })}
                      </span>
                    </div>
                    <div
                      class="mt-1 h-1.5 overflow-hidden rounded-full bg-foreground/10"
                      aria-hidden="true"
                    >
                      <div
                        class={[
                          "h-full rounded-full",
                          full() ? "bg-destructive" : "bg-leaf",
                        ]}
                        style={{
                          width: `${Math.min(100, (use().used / max()) * 100)}%`,
                        }}
                      />
                    </div>
                    <Show when={full()}>
                      <p class="mt-1 text-xs/4 text-muted-foreground">
                        {use().again_at
                          ? t("PLAN.AGAIN", {
                              when: ago(use().again_at ?? "", locale()),
                            })
                          : t("PLAN.FULL")}
                      </p>
                    </Show>
                  </li>
                );
              }}
            </Show>
          );
        }}
      </For>
    </ul>
  );
}
