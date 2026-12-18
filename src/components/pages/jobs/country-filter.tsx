import { For, Show } from "solid-js";
import { useT } from "@/i18n";
import { COUNTRY_FILTERS } from "@/lib/config/constants";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Caret } from "@/components/elements/feedback/caret";
import { FacetCount } from "./facet-count";

/** Jobright's filter chip with a caret, its menu items are links so the filter lives in the URL. */
export function CountryFilter(props: {
  country: string;
  link: (country: string) => string;
  /** Jobs a country gives under the other filters. */
  count?: (country: string) => number;
}) {
  const t = useT();
  const current = () =>
    COUNTRY_FILTERS.find((c) => c.code === props.country) ?? COUNTRY_FILTERS[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("FILTER.COUNTRY")}
        render={(trigger) => <Button {...trigger} variant="chip" size="chip" />}
      >
        <span
          class={[current()?.icon, "h-3 w-4 rounded-xs"]}
          aria-hidden="true"
        />
        {t(current()?.key ?? "FILTER.ALL")}
        <Caret />
      </DropdownMenuTrigger>
      <DropdownMenuContent class="w-56">
        <For each={COUNTRY_FILTERS}>
          {(c) => (
            <DropdownMenuItem
              class="has-data-empty:opacity-50"
              render={(item) => <a {...item} href={props.link(c.code)} />}
            >
              <span class={[c.icon, "h-3 w-4 rounded-xs"]} aria-hidden="true" />
              <span class="flex-1">{t(c.key)}</span>
              <Show when={c.code ? props.count : undefined}>
                {(count) => <FacetCount n={() => count()(c.code)} />}
              </Show>
              <Show when={c.code === props.country}>
                <span class="icon-[lucide--check] size-4" aria-hidden="true" />
              </Show>
            </DropdownMenuItem>
          )}
        </For>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
