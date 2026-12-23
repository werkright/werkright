import { Tooltip as TooltipPrimitive } from "@werkright/solid-base-ui/tooltip";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

function TooltipProvider(props: TooltipPrimitive.Provider.Props) {
  const rest = omit(props, "delay");
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delay={props.delay ?? 0}
      {...rest}
    />
  );
}

function Tooltip(props: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

/** Jobright's black pill tooltip without an arrow. */
function TooltipContent(
  props: Omit<TooltipPrimitive.Popup.Props, "class"> &
    Pick<
      TooltipPrimitive.Positioner.Props,
      "align" | "alignOffset" | "side" | "sideOffset"
    > & { class?: string },
) {
  const rest = omit(
    props,
    "class",
    "side",
    "sideOffset",
    "align",
    "alignOffset",
    "children",
  );
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={props.align ?? "center"}
        alignOffset={props.alignOffset ?? 0}
        side={props.side ?? "top"}
        sideOffset={props.sideOffset ?? 4}
        class="isolate z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          class={cn(
            "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[13px] has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-fit max-w-xs origin-(--transform-origin) bg-foreground text-background",
            props.class,
          )}
          {...rest}
        >
          {props.children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
