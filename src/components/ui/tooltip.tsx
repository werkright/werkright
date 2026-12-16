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

// Jobright's black pill tooltip without an arrow.
const tooltipVariants = {
  default: "",
  pill: "h-6 rounded-full px-2.5 py-0 text-[13px] [&>[data-slot=tooltip-arrow]]:hidden",
};

function TooltipContent(
  props: Omit<TooltipPrimitive.Popup.Props, "class"> &
    Pick<
      TooltipPrimitive.Positioner.Props,
      "align" | "alignOffset" | "side" | "sideOffset"
    > & { class?: string; variant?: keyof typeof tooltipVariants },
) {
  const rest = omit(
    props,
    "variant",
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
            "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-fit max-w-xs origin-(--transform-origin) bg-foreground text-background",
            tooltipVariants[props.variant ?? "default"],
            props.class,
          )}
          {...rest}
        >
          {props.children}
          <TooltipPrimitive.Arrow
            data-slot="tooltip-arrow"
            class="z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5"
          />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
