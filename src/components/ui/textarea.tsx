import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

/** Base UI has no textarea primitive, shadcn styles the native element. */
export function Textarea(props: JSX.IntrinsicElements["textarea"]) {
  const rest = omit(props, "class");
  return (
    <textarea
      data-slot="textarea"
      {...rest}
      class={[
        "flex field-sizing-content max-h-[50svh] min-h-16 w-full rounded-md border border-input bg-input/30 px-2.5 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        props.class,
      ]}
    />
  );
}
