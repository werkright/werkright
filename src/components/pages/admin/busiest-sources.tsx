import { For } from "solid-js";
import { useLocale } from "@/i18n";
import type { AdminSource } from "@/openapi";
import { SourceName } from "./source-name";

const SHOWN = 6;

/** The sources that brought the most new jobs in 24 hours. */
export function BusiestSources(props: { sources: AdminSource[] }) {
  const locale = useLocale();
  const rows = () =>
    props.sources.toSorted((a, b) => b.new_day - a.new_day).slice(0, SHOWN);
  const most = () => Math.max(1, rows()[0]?.new_day ?? 0);
  return (
    <ul class="flex flex-col gap-3">
      <For each={rows()}>
        {(source) => (
          <li class="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_3.5rem] items-center gap-3">
            <SourceName source={source.source} />
            <span class="h-2">
              <span
                class="block h-full rounded-r-sm bg-leaf"
                style={{ width: `${(source.new_day / most()) * 100}%` }}
              />
            </span>
            <span class="text-right tabular-nums">
              {source.new_day.toLocaleString(locale())}
            </span>
          </li>
        )}
      </For>
    </ul>
  );
}
