import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

export function Input(props: JSX.IntrinsicElements["input"]) {
  const rest = omit(props, "class");
  return (
    <input
      data-slot="input"
      {...rest}
      class={[
        "h-9 w-full min-w-0 rounded-md border border-input bg-input/30 px-2.5 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 md:text-sm",
        props.class,
      ]}
    />
  );
}
