import { Separator as SeparatorPrimitive } from "@werkright/solid-base-ui/separator";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

function Separator(
  props: Omit<SeparatorPrimitive.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class", "orientation");
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={props.orientation ?? "horizontal"}
      class={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        props.class,
      )}
      {...rest}
    />
  );
}

export { Separator };
