import { For, Show } from "solid-js";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetClose,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils/cn";
import { listOf, toggled } from "@/lib/utils/search";
import { FacetCount } from "./facet-count";

/** One filter of the drawer: its options as chips, the picked ones marked, each a link like the chip row's. */
export type FilterGroup = {
  name: string;
  /** The label of the option that clears this filter. */
  any: string;
  /** The picked values, comma separated. */
  value: string;
  /** A chip adds or removes its value instead of replacing the picked one. */
  multi?: boolean;
  options: readonly string[];
  label: (value: string) => string;
  link: (value: string) => string;
  count: (value: string) => number | undefined;
};

/** One chip of a group, "" is the one that clears it. */
function Option(props: { group: FilterGroup; value: string }) {
  const on = () =>
    props.value
      ? listOf(props.group.value).includes(props.value)
      : !props.group.value;
  return (
    <a
      href={props.group.link(
        props.value && props.group.multi
          ? toggled(props.group.value, props.value)
          : props.value,
      )}
      aria-current={on() ? "true" : undefined}
      class={cn(
        buttonVariants({
          variant: on() ? "chip-active" : "chip",
          size: "chip",
        }),
        "has-data-empty:opacity-50",
      )}
    >
      {props.value ? props.group.label(props.value) : props.group.any}
      <Show when={props.value}>
        <FacetCount n={() => props.group.count(props.value)} />
      </Show>
    </a>
  );
}

function Group(props: { group: FilterGroup }) {
  return (
    <section class="flex flex-col gap-2">
      <h3 class="text-sm font-medium">{props.group.name}</h3>
      <div class="flex flex-wrap gap-1.5">
        <Option group={props.group} value="" />
        <For each={props.group.options}>
          {(v) => <Option group={props.group} value={v} />}
        </For>
      </div>
    </section>
  );
}

/** Jobright's "All Filters" drawer: the filters beyond field, country and region, with how many are set. */
export function AllFilters(props: {
  groups: FilterGroup[];
  title: string;
  reset: { href: string; label: string };
  done: string;
  closeLabel: string;
}) {
  const active = () => props.groups.filter((g) => g.value).length;
  return (
    <Sheet>
      <SheetTrigger
        render={(trigger) => (
          <Button
            {...trigger}
            variant={active() ? "chip-active" : "chip"}
            size="chip"
            class="max-md:order-first"
          />
        )}
      >
        <span
          class="icon-[lucide--sliders-horizontal] size-3.5"
          aria-hidden="true"
        />
        <span class="max-md:sr-only">{props.title}</span>
        <Show when={active()}>
          {(n) => (
            <Badge variant="mint" size="tag">
              {n()}
            </Badge>
          )}
        </Show>
      </SheetTrigger>
      <SheetContent
        closeLabel={props.closeLabel}
        class="overflow-x-hidden overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle>{props.title}</SheetTitle>
        </SheetHeader>
        <div class="flex flex-col gap-6 px-4">
          {/* Every pick brings new groups, the name keeps the chips and with them the focus. */}
          <For each={props.groups} keyed={(group) => group.name}>
            {(group) => <Group group={group()} />}
          </For>
        </div>
        <SheetFooter class="sticky bottom-0 flex-row justify-between bg-popover">
          <a
            href={props.reset.href}
            class={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            {props.reset.label}
          </a>
          <SheetClose render={(attrs) => <Button {...attrs} size="sm" />}>
            {props.done}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
