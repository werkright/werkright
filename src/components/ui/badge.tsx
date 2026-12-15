import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

const variants = {
  secondary: "bg-secondary text-secondary-foreground",
  success: "bg-success/15 text-success",
  brand: "bg-brand/15 text-foreground",
  info: "bg-info/15 text-foreground",
};

const sizes = {
  default: "h-5 rounded-4xl px-2 py-0.5 text-xs",
  /** Jobright's pill tags in the job detail action bar. */
  lg: "h-8 rounded-lg px-3 text-[13px]",
};

export type BadgeVariant = keyof typeof variants;

export function Badge(
  props: JSX.IntrinsicElements["span"] & {
    variant?: BadgeVariant;
    size?: keyof typeof sizes;
  },
) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <span
      data-slot="badge"
      {...rest}
      class={[
        "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden font-medium whitespace-nowrap [&>svg]:size-3!",
        variants[props.variant ?? "secondary"],
        sizes[props.size ?? "default"],
        props.class,
      ]}
    />
  );
}
