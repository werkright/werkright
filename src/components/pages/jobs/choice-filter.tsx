import { For, Show } from "solid-js";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Caret } from "@/components/elements/feedback/caret";

/** One of Jobright's single choice chips (job type, level), its items are links so the filter lives in the URL. */
export function ChoiceFilter<T extends string>(props: {
  value: T | "";
  options: readonly T[];
  /** The translated label of an option, or of "" for the item that clears the filter. */
  label: (value: T | "") => string;
  name: string;
  icon: string;
  link: (value: T | "") => string;
}) {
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
        <For each={["" as const, ...props.options]}>
          {(v) => (
            <DropdownMenuItem
              render={(item) => <a {...item} href={props.link(v)} />}
            >
              <span class="flex-1">{props.label(v)}</span>
              <Show when={v === props.value}>
                <span class="icon-[lucide--check] size-4" aria-hidden="true" />
              </Show>
            </DropdownMenuItem>
          )}
        </For>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
