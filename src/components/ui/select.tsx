import { Select as BaseSelect } from "@werkright/solid-base-ui/select";
import { For, omit } from "solid-js";

type Option = { value: string; label: string };

/** shadcn select on Base UI's listbox, `name` submits the value through a hidden input. */
export function Select(
  props: Omit<BaseSelect.Trigger.Props, "class" | "value" | "defaultValue"> & {
    options: Option[];
    name?: string;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    size?: "sm" | "default";
    class?: string;
  },
) {
  const rest = omit(
    props,
    "class",
    "options",
    "name",
    "value",
    "defaultValue",
    "onValueChange",
    "size",
    "disabled",
  );
  return (
    <BaseSelect.Root
      items={props.options}
      name={props.name}
      value={props.value}
      defaultValue={props.defaultValue}
      disabled={props.disabled}
      onValueChange={(value) => {
        if (value != null) props.onValueChange?.(value);
      }}
    >
      <BaseSelect.Trigger
        data-slot="select-trigger"
        {...rest}
        class={[
          "inline-flex items-center justify-between gap-1.5 rounded-md border border-input bg-input/30 pr-2 pl-2.5 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none hover:bg-input/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-placeholder:text-muted-foreground",
          props.size === "sm" ? "h-8" : "h-9",
          props.class,
        ]}
      >
        <BaseSelect.Value class="line-clamp-1 flex-1 text-left" />
        <span
          class="pointer-events-none icon-[lucide--chevron-down] size-4 text-muted-foreground"
          aria-hidden="true"
        />
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner class="z-50" sideOffset={4}>
          <BaseSelect.Popup
            data-slot="select-content"
            class="max-h-(--available-height) min-w-(--anchor-width) overflow-x-hidden overflow-y-auto rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none"
          >
            <BaseSelect.List>
              <For each={props.options}>
                {(option) => (
                  <BaseSelect.Item
                    value={option.value}
                    data-slot="select-item"
                    class="relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-medium"
                  >
                    <BaseSelect.ItemText class="flex-1 whitespace-nowrap">
                      {option.label}
                    </BaseSelect.ItemText>
                    <BaseSelect.ItemIndicator class="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
                      <span
                        class="icon-[lucide--check] size-4"
                        aria-hidden="true"
                      />
                    </BaseSelect.ItemIndicator>
                  </BaseSelect.Item>
                )}
              </For>
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
