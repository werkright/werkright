import { For, Show } from "solid-js";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Caret } from "@/components/elements/feedback/caret";
import { listOf, toggled } from "@/lib/utils/search";
import { FacetCount } from "./facet-count";

/**
 * One of Jobright's choice chips (field, country, region), its items are links so the filter lives in the URL. With
 * `multi` an item adds or removes its value and the menu stays open, any picked value matches.
 */
export function ChoiceFilter<T extends string>(props: {
  /** The picked values, comma separated. */
  value: string;
  options: readonly T[];
  /** The translated label of an option, or of "" for the item that clears the filter. */
  label: (value: T | "") => string;
  name: string;
  icon: string;
  /** An icon per option (country flags), shown in the items and in the chip. */
  optionIcon?: (value: T | "") => string;
  /** The URL with the filter set to these values, comma separated. */
  link: (value: string) => string;
  /** Jobs an option gives under the other filters. */
  count?: (value: T) => number | undefined;
  multi?: boolean;
}) {
  const picked = () =>
    props.options.filter((o) => listOf(props.value).includes(o));
  const first = (): T | "" => picked()[0] ?? "";
  const chipLabel = () =>
    picked().length > 1
      ? `${props.label(first())} +${picked().length - 1}`
      : props.label(first());
  const item = (v: T | "", n?: () => number | undefined) => (
    <DropdownMenuItem
      class="has-data-empty:opacity-50"
      closeOnClick={!props.multi || v === ""}
      render={(attrs) => (
        <a
          {...attrs}
          href={props.link(v && props.multi ? toggled(props.value, v) : v)}
        />
      )}
    >
      <Show when={props.optionIcon}>
        {(icon) => (
          <span class={[icon()(v), "h-3 w-4 rounded-xs"]} aria-hidden="true" />
        )}
      </Show>
      <span class="flex-1">{props.label(v)}</span>
      <Show when={n}>{(get) => <FacetCount n={get()} />}</Show>
      <span
        class={[
          "icon-[lucide--check] size-4 shrink-0",
          !(v ? picked().includes(v) : !picked().length) && "invisible",
        ]}
        aria-hidden="true"
      />
    </DropdownMenuItem>
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${props.name}: ${chipLabel()}`}
        render={(trigger) => (
          <Button
            {...trigger}
            variant={picked().length ? "chip-active" : "chip"}
            size="chip"
          />
        )}
      >
        <Show
          when={props.optionIcon}
          fallback={
            <span class={`${props.icon} size-3.5`} aria-hidden="true" />
          }
        >
          {(icon) => (
            <span
              class={[icon()(first()), "h-3 w-4 rounded-xs"]}
              aria-hidden="true"
            />
          )}
        </Show>
        {chipLabel()}
        <Caret />
      </DropdownMenuTrigger>
      <DropdownMenuContent class="w-64">
        {item("")}
        <For each={props.options}>
          {(v) => {
            const count = props.count;
            return item(v, count && (() => count(v)));
          }}
        </For>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
