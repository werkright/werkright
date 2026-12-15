import { Button as BaseButton, type ButtonProps } from "solid-base-ui/button";
import { omit } from "solid-js";

const variants = {
  default:
    "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
  outline:
    "border-input bg-input/30 shadow-xs hover:bg-input/50 hover:text-foreground",
  secondary:
    "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
  ghost: "border-transparent hover:bg-muted/50 hover:text-foreground",
  /** Jobright's primary action, a mint pill with uppercase label. */
  brand:
    "rounded-full! border-transparent bg-brand font-bold text-brand-foreground uppercase hover:bg-brand/80",
};

const sizes = {
  default: "h-9 gap-1.5 rounded-md px-2.5",
  sm: "h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5",
  lg: "h-10 gap-1.5 rounded-md px-3",
  icon: "size-9 rounded-md",
  "icon-sm": "size-8 rounded-[min(var(--radius-md),10px)]",
};

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

/** shadcn base-vega button classes, also for links styled as buttons. */
export function buttonVariants(
  variant: ButtonVariant = "default",
  size: ButtonSize = "default",
) {
  return [
    "inline-flex shrink-0 items-center justify-center border bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    variants[variant],
    sizes[size],
  ];
}

export function Button(
  props: ButtonProps & { variant?: ButtonVariant; size?: ButtonSize },
) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <BaseButton
      data-slot="button"
      {...rest}
      class={[buttonVariants(props.variant, props.size), props.class]}
    />
  );
}
