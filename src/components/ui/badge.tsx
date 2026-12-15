import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

const variants = {
  secondary: "bg-secondary text-secondary-foreground",
  success: "bg-success/15 text-success",
  brand: "bg-brand/15 text-foreground",
  info: "bg-info/15 text-foreground",
};

export type BadgeVariant = keyof typeof variants;

export function Badge(
  props: JSX.IntrinsicElements["span"] & { variant?: BadgeVariant },
) {
  const rest = omit(props, "class", "variant");
  return (
    <span
      data-slot="badge"
      {...rest}
      class={[
        "inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl px-2 py-0.5 text-xs font-medium whitespace-nowrap [&>svg]:size-3!",
        variants[props.variant ?? "secondary"],
        props.class,
      ]}
    />
  );
}
