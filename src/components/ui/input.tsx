import type { JSX } from "@solidjs/web";
import { Input as BaseInput } from "solid-base-ui/input";
import { omit } from "solid-js";

export const inputClass =
  "h-9 w-full min-w-0 rounded-md border border-input bg-input/30 px-2.5 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-invalid:border-destructive data-invalid:ring-3 data-invalid:ring-destructive/20 md:text-sm";

export function Input(props: JSX.IntrinsicElements["input"]) {
  const rest = omit(props, "class");
  return (
    <BaseInput data-slot="input" {...rest} class={[inputClass, props.class]} />
  );
}
