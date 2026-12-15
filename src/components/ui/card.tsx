import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

export function Card(props: JSX.IntrinsicElements["div"]) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card"
      {...rest}
      class={[
        "overflow-hidden rounded-xl bg-card text-sm text-card-foreground shadow-xs ring-1 ring-foreground/10",
        props.class,
      ]}
    />
  );
}
