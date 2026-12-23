import { Slider as SliderPrimitive } from "@werkright/solid-base-ui/slider";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

/** shadcn's single thumb slider on solid-base-ui. */
function Slider(
  props: Omit<SliderPrimitive.Root.Props<number>, "class"> & {
    class?: string;
    /** What a screen reader says for a value, the number itself by default. */
    valueText?: (value: number) => string;
  },
) {
  const rest = omit(props, "class", "valueText");
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      thumbAlignment="edge"
      class={cn("data-horizontal:w-full data-vertical:h-full", props.class)}
      {...rest}
    >
      <SliderPrimitive.Control class="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderPrimitive.Track
          data-slot="slider-track"
          class="relative grow overflow-hidden rounded-full bg-foreground/20 select-none data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            class="bg-primary select-none data-horizontal:h-full data-vertical:w-full"
          />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          aria-label={props["aria-label"]}
          getAriaValueText={(formatted, value) =>
            props.valueText?.(value) ?? formatted
          }
          class="block size-4 shrink-0 rounded-full border border-primary bg-white shadow-sm ring-ring/50 transition-[color,box-shadow] select-none hover:ring-4 disabled:pointer-events-none disabled:opacity-50 has-focus-visible:ring-4"
        />
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export { Slider };
