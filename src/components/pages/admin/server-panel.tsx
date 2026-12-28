import { For, Show } from "solid-js";
import { Card } from "@/components/ui/card";
import { useLocale, useT } from "@/i18n";
import { serverMeters } from "@/lib/utils/admin";
import type { AdminServer } from "@/openapi";

/** How full and how busy the machine is, a full bar in red needs a look. */
export function ServerPanel(props: { server?: AdminServer | null }) {
  const t = useT();
  const locale = useLocale();
  const number = (n: number) =>
    n.toLocaleString(locale(), { maximumFractionDigits: 1 });
  return (
    <Show
      when={props.server}
      fallback={<p class="text-muted-foreground">{t("ADMIN.NO_SERVER")}</p>}
    >
      {(server) => (
        <div class="grid gap-3 md:grid-cols-2 md:gap-4">
          <For each={serverMeters(server())}>
            {(meter) => (
              <Card variant="flat" class="gap-0 p-4 md:p-5">
                <div class="flex items-center gap-2 text-[13px] text-muted-foreground">
                  <span
                    class={[meter.icon, "size-4 shrink-0"]}
                    aria-hidden="true"
                  />
                  {t(meter.key)}
                </div>
                <div class="mt-2 flex items-baseline justify-between gap-4">
                  <span
                    class={[
                      "text-2xl/8 font-bold tracking-tight tabular-nums md:text-[28px]/9",
                      meter.high && "text-destructive",
                    ]}
                  >
                    {Math.round(meter.share * 100)} %
                  </span>
                  <span class="text-[13px] text-muted-foreground tabular-nums">
                    {t(meter.unit, {
                      used: number(meter.used),
                      total: number(meter.total),
                    })}
                  </span>
                </div>
                <div class="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    class={[
                      "h-full rounded-full",
                      meter.high ? "bg-destructive" : "bg-leaf",
                    ]}
                    style={{ width: `${Math.min(1, meter.share) * 100}%` }}
                  />
                </div>
                <p class="mt-3 text-[13px]/5 text-muted-foreground">
                  {t(meter.note)}
                </p>
              </Card>
            )}
          </For>
        </div>
      )}
    </Show>
  );
}
