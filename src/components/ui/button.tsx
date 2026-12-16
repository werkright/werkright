import {
  Button as BaseButton,
  type ButtonProps,
} from "@werkright/solid-base-ui/button";
import { omit } from "solid-js";

const variants = {
  default:
    "border-transparent bg-primary font-medium text-primary-foreground hover:bg-primary/80",
  outline:
    "border-input bg-input/30 font-medium shadow-xs hover:bg-input/50 hover:text-foreground",
  secondary:
    "border-transparent bg-secondary font-medium text-secondary-foreground hover:bg-secondary/80",
  ghost:
    "border-transparent font-medium hover:bg-muted/50 hover:text-foreground aria-expanded:bg-muted/50",
  destructive:
    "border-transparent bg-destructive/10 font-medium text-destructive hover:bg-destructive/20",
  /** Jobright's primary action, a mint pill with uppercase label. */
  brand:
    "border-transparent bg-brand font-bold text-brand-foreground uppercase hover:bg-brand/80",
};

const sizes = {
  default: "h-9 gap-1.5 rounded-md px-2.5 text-sm",
  sm: "h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 text-sm",
  lg: "h-10 gap-1.5 rounded-md px-3 text-sm",
  icon: "size-9 rounded-md text-sm",
  "icon-sm": "size-8 rounded-[min(var(--radius-md),10px)] text-sm",
  /** Jobright's landing call to action, a 56px pill. */
  xl: "h-14 min-w-70 gap-2 rounded-full px-10 text-xl",
  /** Round avatar trigger in the header. */
  avatar: "size-9 overflow-hidden rounded-full p-0",
  /** Jobright's mint APPLY pill on job cards. */
  cta: "h-8 gap-1 rounded-full px-5 text-sm",
  /** Header pills, Jobright's sign in and join buttons. */
  "pill-sm": "h-9 gap-1.5 rounded-full px-6 text-[15px]",
  /** The smaller landing pill under each feature. */
  pill: "h-12 min-w-64 gap-2 rounded-full px-10 text-xl",
};

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

/** shadcn base-vega button classes, also for links styled as buttons. */
export function buttonVariants(
  variant: ButtonVariant = "default",
  size: ButtonSize = "default",
) {
  return [
    "inline-flex shrink-0 items-center justify-center border bg-clip-padding whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    variants[variant],
    sizes[size],
  ];
}

export function Button(
  props: Omit<ButtonProps, "class"> & {
    class?: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
  },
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
