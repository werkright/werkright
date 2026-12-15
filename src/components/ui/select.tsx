import type { JSX } from "@solidjs/web";
import { Select as BaseSelect } from "solid-base-ui/select";
import { For, omit } from "solid-js";

type Option = { value: string; label: string };

/**
 * shadcn select trigger on a native customizable select: the picker opens as a styled popup in
 * browsers with `appearance: base-select`, and stays the system control elsewhere.
 */
export function Select(
  props: Omit<JSX.IntrinsicElements["select"], "onChange"> & {
    options: Option[];
    onValueChange?: (value: string) => void;
    size?: "sm" | "default";
  },
) {
  const rest = omit(props, "class", "options", "size");
  return (
    <BaseSelect.Root
      data-slot="select"
      {...rest}
      class={[
        "flex w-fit [appearance:base-select] items-center justify-between gap-1.5 rounded-md border border-input bg-input/30 px-2.5 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
        "[&::picker(select)]:rounded-md [&::picker(select)]:border [&::picker(select)]:border-border [&::picker(select)]:bg-popover [&::picker(select)]:p-1 [&::picker(select)]:text-popover-foreground [&::picker(select)]:shadow-md [&::picker-icon]:text-muted-foreground",
        props.size === "sm" ? "h-8" : "h-9",
        props.class,
      ]}
    >
      <BaseSelect.Trigger class="flex items-center gap-1.5">
        <BaseSelect.Value />
      </BaseSelect.Trigger>
      <For each={props.options}>
        {(option) => (
          <BaseSelect.Item
            value={option.value}
            class="flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none checked:font-medium hover:bg-accent focus:bg-accent [&::checkmark]:order-last [&::checkmark]:ml-auto"
          >
            {option.label}
          </BaseSelect.Item>
        )}
      </For>
    </BaseSelect.Root>
  );
}
