import type { ComponentProps } from "@solidjs/web";
import { Input as InputPrimitive } from "@werkright/solid-base-ui/input";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

// Jobright's grey filled field on the landing search row.
const inputVariants = {
  default: "",
  fill: "h-12 rounded-[12px] border-transparent bg-foreground/4 px-3 font-medium shadow-none placeholder:text-foreground dark:bg-foreground/4 md:text-sm",
  // Jobright's white field with a hairline inset border.
  chip: "h-8 rounded-lg border-0 bg-card shadow-none ring-1 ring-input ring-inset dark:bg-card md:text-[13px]",
};

function Input(
  props: Omit<ComponentProps<"input">, "class"> & {
    class?: string;
    variant?: keyof typeof inputVariants;
  },
) {
  const rest = omit(props, "class", "type", "variant");
  return (
    <InputPrimitive
      type={props.type}
      data-slot="input"
      class={cn(
        "dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 h-9 rounded-md border bg-transparent px-2.5 py-1 text-base shadow-xs transition-[color,box-shadow] file:h-7 file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 md:text-sm w-full min-w-0 outline-none placeholder-shown:text-ellipsis file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        inputVariants[props.variant ?? "default"],
        props.class,
      )}
      {...rest}
    />
  );
}

export { Input };
