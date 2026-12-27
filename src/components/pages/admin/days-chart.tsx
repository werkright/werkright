import { For } from "solid-js";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLocale, useT } from "@/i18n";
import { intlLocale } from "@/lib/config/constants";
import type { Day } from "@/openapi";

/** New jobs per day as bars, the exact numbers in each bar's tooltip and above the highest and the latest. */
export function DaysChart(props: { days: Day[] }) {
  const t = useT();
  const locale = useLocale();
  const most = () => Math.max(1, ...props.days.map((day) => day.new));
  const number = (n: number) => n.toLocaleString(locale());
  const date = (day: Day, style: Intl.DateTimeFormatOptions) =>
    Temporal.PlainDate.from(day.day).toLocaleString(
      intlLocale(locale()),
      style,
    );
  const text = (day: Day) =>
    t("ADMIN.DAY", { new: number(day.new), closed: number(day.closed) });
  return (
    <div class="flex h-48">
      <For each={props.days}>
        {(day, index) => (
          <Tooltip>
            <TooltipTrigger
              render={(trigger) => (
                <button
                  {...trigger}
                  type="button"
                  aria-label={`${date(day, { dateStyle: "medium" })}, ${text(day)}`}
                  class="group flex h-full min-w-0 flex-1 cursor-default flex-col justify-end text-center"
                >
                  <span class="text-[11px] whitespace-nowrap text-muted-foreground">
                    {day.new === most() || index() === props.days.length - 1
                      ? number(day.new)
                      : ""}
                  </span>
                  <span
                    class="mx-auto w-3/4 max-w-10 rounded-t-sm bg-leaf group-hover:bg-foreground"
                    style={{ height: `${(day.new / most()) * 75}%` }}
                  />
                  <span class="border-t border-border pt-1 text-[11px] text-muted-foreground max-sm:h-0 max-sm:overflow-hidden max-sm:pt-0">
                    {date(day, { day: "numeric", month: "numeric" })}
                  </span>
                </button>
              )}
            />
            <TooltipContent>
              {date(day, { dateStyle: "medium" })}
              <br />
              {text(day)}
            </TooltipContent>
          </Tooltip>
        )}
      </For>
    </div>
  );
}
