import {
  Toggle as BaseToggle,
  type ToggleProps,
} from "@werkright/solid-base-ui/toggle";
import { omit } from "solid-js";

const variants = {
  default: "rounded-md border-transparent bg-transparent data-pressed:bg-muted",
  outline:
    "rounded-md border-input bg-transparent shadow-xs data-pressed:bg-muted",
  /** Jobright's round card actions. */
  soft: "rounded-full border-transparent bg-muted hover:bg-accent data-pressed:bg-brand/25",
  "soft-destructive":
    "rounded-full border-transparent bg-muted hover:bg-accent data-pressed:bg-destructive/15 data-pressed:text-destructive",
};

const sizes = {
  sm: "h-8 min-w-8 px-2",
  default: "h-9 min-w-9 px-2.5",
  "icon-sm": "size-8",
};

/** shadcn toggle classes, also for links that act as a filter (aria-current marks them). */
export function toggleVariants(
  variant: keyof typeof variants = "default",
  size: keyof typeof sizes = "default",
) {
  return [
    "inline-flex items-center justify-center gap-1.5 border text-sm font-medium whitespace-nowrap transition-[color,box-shadow] outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-[current=page]:bg-muted aria-[current=true]:bg-muted [&_svg]:pointer-events-none [&_svg]:shrink-0",
    variants[variant],
    sizes[size],
  ];
}

export function Toggle(
  props: Omit<ToggleProps, "class"> & {
    class?: string;
    variant?: keyof typeof variants;
    size?: keyof typeof sizes;
  },
) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <BaseToggle
      data-slot="toggle"
      {...rest}
      class={[toggleVariants(props.variant, props.size), props.class]}
    />
  );
}
