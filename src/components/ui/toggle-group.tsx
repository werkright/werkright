import { Toggle as TogglePrimitive } from "@werkright/solid-base-ui/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@werkright/solid-base-ui/toggle-group";
import type { VariantProps } from "class-variance-authority";
import { createContext, omit, useContext } from "solid-js";
import { toggleVariants } from "@/components/ui/toggle";
import { cn } from "@/lib/utils/cn";

const ToggleGroupContext = createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number;
    orientation?: "horizontal" | "vertical";
  }
>({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal",
});

function ToggleGroup(
  props: Omit<ToggleGroupPrimitive.Props, "class"> &
    VariantProps<typeof toggleVariants> & {
      class?: string;
      spacing?: number;
      orientation?: "horizontal" | "vertical";
    },
) {
  const rest = omit(
    props,
    "class",
    "variant",
    "size",
    "spacing",
    "orientation",
    "children",
  );
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={props.variant}
      data-size={props.size}
      data-spacing={props.spacing ?? 2}
      data-orientation={props.orientation ?? "horizontal"}
      style={{ "--gap": String(props.spacing ?? 2) }}
      class={cn(
        "rounded-md data-[spacing=0]:data-[variant=outline]:shadow-xs group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] data-vertical:flex-col data-vertical:items-stretch",
        props.class,
      )}
      {...rest}
    >
      <ToggleGroupContext
        value={{
          get variant() {
            return props.variant;
          },
          get size() {
            return props.size;
          },
          get spacing() {
            return props.spacing ?? 2;
          },
          get orientation() {
            return props.orientation ?? "horizontal";
          },
        }}
      >
        {props.children}
      </ToggleGroupContext>
    </ToggleGroupPrimitive>
  );
}

function ToggleGroupItem(
  props: Omit<TogglePrimitive.Props, "class"> &
    VariantProps<typeof toggleVariants> & { class?: string },
) {
  const context = useContext(ToggleGroupContext);
  const rest = omit(props, "class", "children", "variant", "size");
  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-variant={context.variant || props.variant || "default"}
      data-size={context.size || props.size || "default"}
      data-spacing={context.spacing}
      class={cn(
        "data-[state=on]:bg-muted group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 group-data-[spacing=0]/toggle-group:shadow-none group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-1.5 group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-l-md group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-md group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-r-md group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-md shrink-0 focus:z-10 focus-visible:z-10 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t",
        toggleVariants({
          variant: context.variant || props.variant || "default",
          size: context.size || props.size || "default",
        }),
        props.class,
      )}
      {...rest}
    >
      {props.children}
    </TogglePrimitive>
  );
}

export { ToggleGroup, ToggleGroupItem };
