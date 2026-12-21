import { Popover as PopoverPrimitive } from "@werkright/solid-base-ui/popover";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

function Popover(props: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger(props: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverContent(
  props: Omit<PopoverPrimitive.Popup.Props, "class"> &
    Pick<
      PopoverPrimitive.Positioner.Props,
      "align" | "alignOffset" | "side" | "sideOffset"
    > & { class?: string },
) {
  const rest = omit(
    props,
    "align",
    "alignOffset",
    "side",
    "sideOffset",
    "class",
  );
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        class="isolate z-50"
        align={props.align ?? "center"}
        alignOffset={props.alignOffset ?? 0}
        side={props.side ?? "bottom"}
        sideOffset={props.sideOffset ?? 4}
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          class={cn(
            "bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 flex flex-col gap-4 rounded-md p-4 text-sm shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-72 origin-(--transform-origin) outline-hidden",
            props.class,
          )}
          {...rest}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

function PopoverTitle(
  props: Omit<PopoverPrimitive.Title.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      class={cn("font-medium", props.class)}
      {...rest}
    />
  );
}

export { Popover, PopoverContent, PopoverTitle, PopoverTrigger };
