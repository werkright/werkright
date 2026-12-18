import { For, Show } from "solid-js";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Caret } from "@/components/elements/feedback/caret";
import { FacetCount } from "./facet-count";

/** One of Jobright's single choice chips (job type, level), its items are links so the filter lives in the URL. */
export function ChoiceFilter<T extends string>(props: {
  value: T | "";
  options: readonly T[];
  /** The translated label of an option, or of "" for the item that clears the filter. */
  label: (value: T | "") => string;
  name: string;
  icon: string;
  link: (value: T | "") => string;
  /** Jobs an option gives under the other filters. */
  count?: (value: T) => number;
}) {
  const item = (v: T | "", n?: () => number) => (
    <DropdownMenuItem
      class="has-data-empty:opacity-50"
      render={(attrs) => <a {...attrs} href={props.link(v)} />}
    >
      <span class="flex-1">{props.label(v)}</span>
      <Show when={n}>{(get) => <FacetCount n={get()} />}</Show>
      <Show when={v === props.value}>
        <span class="icon-[lucide--check] size-4" aria-hidden="true" />
      </Show>
    </DropdownMenuItem>
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={props.name}
        render={(trigger) => (
          <Button
            {...trigger}
            variant={props.value ? "chip-active" : "chip"}
            size="chip"
          />
        )}
      >
        <span class={`${props.icon} size-3.5`} aria-hidden="true" />
        {props.label(props.value)}
        <Caret />
      </DropdownMenuTrigger>
      <DropdownMenuContent class="w-56">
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
