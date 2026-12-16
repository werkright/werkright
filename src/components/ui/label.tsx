import type { ComponentProps } from "@solidjs/web";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

function Label(
  props: Omit<ComponentProps<"label">, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <label
      data-slot="label"
      class={cn(
        "gap-2 text-sm leading-none font-medium group-data-[disabled=true]:opacity-50 peer-disabled:opacity-50 flex items-center select-none group-data-[disabled=true]:pointer-events-none peer-disabled:cursor-not-allowed",
        props.class,
      )}
      {...rest}
    />
  );
}

export { Label };
