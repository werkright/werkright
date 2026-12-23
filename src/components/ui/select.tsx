import type { ComponentProps } from "@solidjs/web";
import { Select as SelectPrimitive } from "@werkright/solid-base-ui/select";
import { omit } from "solid-js";
import { Caret } from "@/components/elements/feedback/caret";
import { cn } from "@/lib/utils/cn";

const Select = SelectPrimitive.Root;

function SelectGroup(
  props: Omit<SelectPrimitive.Group.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      class={cn("scroll-my-1 p-1", props.class)}
      {...rest}
    />
  );
}

function SelectValue(
  props: Omit<SelectPrimitive.Value.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      class={cn("flex flex-1 text-left", props.class)}
      {...rest}
    />
  );
}

// Jobright's white select with a hairline inset border.
const selectTriggerVariants = {
  default: "",
  chip: "border-0 bg-card ring-1 ring-input ring-inset shadow-none rounded-lg text-[13px] data-placeholder:text-foreground dark:bg-card",
  status:
    "border-0 bg-card ring-1 ring-input ring-inset shadow-none rounded-lg text-[13px] data-[size=sm]:h-8 w-40 dark:bg-card data-popup-open:outline-2 data-popup-open:outline-solid data-popup-open:outline-ring",
  fill: "data-[size=default]:h-12 rounded-[12px] border-transparent bg-foreground/4 px-3 font-medium shadow-none data-placeholder:text-foreground dark:bg-foreground/4 dark:hover:bg-foreground/8",
};

function SelectTrigger(
  props: Omit<SelectPrimitive.Trigger.Props, "class"> & {
    class?: string;
    size?: "sm" | "default";
    variant?: keyof typeof selectTriggerVariants;
  },
) {
  const rest = omit(props, "class", "size", "variant", "children");
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={props.size ?? "default"}
      class={cn(
        "border-input data-placeholder:text-muted-foreground dark:bg-input/30 dark:hover:bg-input/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 gap-1.5 rounded-md border bg-transparent py-2 pr-2 pl-2.5 text-sm shadow-xs transition-[color,box-shadow] focus-visible:ring-3 aria-invalid:ring-3 data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:gap-1.5 [&_svg:not([class*='size-'])]:size-4 flex w-fit items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
        selectTriggerVariants[props.variant ?? "default"],
        props.class,
      )}
      {...rest}
    >
      {props.children}
      <SelectPrimitive.Icon
        render={(icon) => {
          // An svg drops Base UI's text glyph child, a masked span would draw it.
          const iconProps = omit(icon, "children");
          return props.variant === "chip" || props.variant === "status" ? (
            <span {...iconProps} class="pointer-events-none flex">
              <Caret />
            </span>
          ) : (
            <span
              {...iconProps}
              class="pointer-events-none icon-[lucide--chevron-down] size-4 text-muted-foreground"
              aria-hidden="true"
            />
          );
        }}
      />
    </SelectPrimitive.Trigger>
  );
}

function SelectContent(
  props: Omit<SelectPrimitive.Popup.Props, "class"> &
    Pick<
      SelectPrimitive.Positioner.Props,
      "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
    > & { class?: string },
) {
  const rest = omit(
    props,
    "class",
    "children",
    "side",
    "sideOffset",
    "align",
    "alignOffset",
    "alignItemWithTrigger",
  );
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={props.side ?? "bottom"}
        sideOffset={props.sideOffset ?? 4}
        align={props.align ?? "center"}
        alignOffset={props.alignOffset ?? 0}
        alignItemWithTrigger={props.alignItemWithTrigger ?? true}
        class="isolate z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={props.alignItemWithTrigger ?? true}
          class={cn(
            "bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 min-w-[max(9rem,var(--anchor-width))] rounded-md shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 relative isolate z-50 max-h-(--available-height) w-max max-w-(--available-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto data-[align-trigger=true]:animate-none",
            props.class,
          )}
          {...rest}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List>{props.children}</SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

function SelectLabel(
  props: Omit<SelectPrimitive.GroupLabel.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      class={cn("text-muted-foreground px-2 py-1.5 text-xs", props.class)}
      {...rest}
    />
  );
}

// Jobright tints the chosen status mint.
const selectItemVariants = {
  default: "",
  tint: "data-[selected]:bg-brand/10 data-[selected]:font-medium data-[selected]:focus:bg-brand/20",
};

function SelectItem(
  props: Omit<SelectPrimitive.Item.Props, "class"> & {
    class?: string;
    variant?: keyof typeof selectItemVariants;
  },
) {
  const rest = omit(props, "class", "children", "variant");
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      class={cn(
        "focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2 relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        selectItemVariants[props.variant ?? "default"],
        props.class,
      )}
      {...rest}
    >
      <SelectPrimitive.ItemText class="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {props.children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={(indicator) => (
          <span
            {...indicator}
            class="pointer-events-none absolute right-2 flex size-4 items-center justify-center"
          >
            <span
              class="pointer-events-none icon-[lucide--check] size-4"
              aria-hidden="true"
            />
          </span>
        )}
      />
    </SelectPrimitive.Item>
  );
}

function SelectSeparator(
  props: Omit<SelectPrimitive.Separator.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      class={cn("bg-border -mx-1 my-1 h-px pointer-events-none", props.class)}
      {...rest}
    />
  );
}

function SelectScrollUpButton(
  props: Omit<ComponentProps<typeof SelectPrimitive.ScrollUpArrow>, "class"> & {
    class?: string;
  },
) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      class={cn(
        "bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 top-0 w-full",
        props.class,
      )}
      {...rest}
    >
      <span class="icon-[lucide--chevron-up] size-4" aria-hidden="true" />
    </SelectPrimitive.ScrollUpArrow>
  );
}

function SelectScrollDownButton(
  props: Omit<
    ComponentProps<typeof SelectPrimitive.ScrollDownArrow>,
    "class"
  > & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      class={cn(
        "bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 bottom-0 w-full",
        props.class,
      )}
      {...rest}
    >
      <span class="icon-[lucide--chevron-down] size-4" aria-hidden="true" />
    </SelectPrimitive.ScrollDownArrow>
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
