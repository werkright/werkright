import { Dynamic, type JSX } from "@solidjs/web";
import { omit } from "solid-js";

/** Jobright's 1200px landing column, a section or a plain block. */
export function Container(
  props: JSX.HTMLAttributes<HTMLElement> & { as?: "section" | "div" },
) {
  const rest = omit(props, "class", "as");
  return (
    <Dynamic
      component={props.as ?? "div"}
      {...rest}
      class={["mx-auto w-full max-w-[1200px] px-4", props.class]}
    />
  );
}
