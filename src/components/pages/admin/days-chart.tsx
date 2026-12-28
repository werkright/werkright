import { For } from "solid-js";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLocale } from "@/i18n";
import { intlLocale } from "@/lib/config/constants";

type Bar = { day: string; value: number; text: string };

/** Dates that fit below the bars. */
const LABELS = 14;

/** One bar per day, the exact numbers in each bar's tooltip and above the highest and the latest. */
export function DaysChart(props: { days: Bar[] }) {
  const locale = useLocale();
  const most = () => Math.max(1, ...props.days.map((day) => day.value));
  const step = () => Math.ceil(props.days.length / LABELS);
  const date = (day: Bar, style: Intl.DateTimeFormatOptions) =>
    Temporal.PlainDate.from(day.day).toLocaleString(
      intlLocale(locale()),
      style,
    );
  const last = () => props.days.length - 1;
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
                  aria-label={`${date(day, { dateStyle: "medium" })}, ${day.text}`}
                  class="group flex h-full min-w-0 flex-1 cursor-default flex-col justify-end text-center"
                >
                  <span class="flex justify-center text-[11px] whitespace-nowrap text-muted-foreground">
                    {day.value === most() || index() === last()
                      ? day.value.toLocaleString(locale())
                      : ""}
                  </span>
                  <span
                    class="mx-auto w-3/4 max-w-10 rounded-t-sm bg-leaf group-hover:bg-foreground"
                    style={{ height: `${(day.value / most()) * 75}%` }}
                  />
                  <span class="flex h-5 justify-center border-t border-border pt-1 text-[11px] whitespace-nowrap text-muted-foreground max-sm:h-0 max-sm:overflow-hidden max-sm:pt-0">
                    {(last() - index()) % step() === 0
                      ? date(day, { day: "numeric", month: "numeric" })
                      : ""}
                  </span>
                </button>
              )}
            />
            <TooltipContent>
              {date(day, { dateStyle: "medium" })}
              <br />
              {day.text}
            </TooltipContent>
          </Tooltip>
        )}
      </For>
    </div>
  );
}
