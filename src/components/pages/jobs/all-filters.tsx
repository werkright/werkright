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

function Group(props: { group: FilterGroup }) {
  const on = (v: string) =>
    v ? listOf(props.group.value).includes(v) : !props.group.value;
  const chip = (v: string, text: string, n?: () => number | undefined) => (
    <a
      href={props.group.link(
        v && props.group.multi ? toggled(props.group.value, v) : v,
      )}
      aria-current={on(v) ? "true" : undefined}
      class={cn(
        buttonVariants({
          variant: on(v) ? "chip-active" : "chip",
          size: "chip",
        }),
      )}
    >
      {text}
      <Show when={n}>{(get) => <FacetCount n={get()} />}</Show>
    </a>
  );
  return (
    <section class="flex flex-col gap-2">
      <h3 class="text-sm font-medium">{props.group.name}</h3>
      <div class="flex flex-wrap gap-1.5">
        {chip("", props.group.any)}
        <For each={props.group.options}>
          {(v) => chip(v, props.group.label(v), () => props.group.count(v))}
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
          />
        )}
      >
        <span
          class="icon-[lucide--sliders-horizontal] size-3.5"
          aria-hidden="true"
        />
        {props.title}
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
        class="overflow-x-hidden overflow-y-auto max-sm:w-full"
      >
        <SheetHeader>
          <SheetTitle>{props.title}</SheetTitle>
        </SheetHeader>
        <div class="flex flex-col gap-6 px-4">
          <For each={props.groups}>{(group) => <Group group={group} />}</For>
        </div>
        <SheetFooter class="flex-row justify-between">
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
