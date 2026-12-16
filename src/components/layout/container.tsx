import { Dynamic, type JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

/** Jobright's 1200px landing column, a section or a plain block. */
export function Container(
  props: JSX.HTMLAttributes<HTMLElement> & { as?: "section" | "div" },
) {
  const rest = omit(props, "class", "as");
  return (
    <Dynamic
      component={props.as ?? "div"}
      {...rest}
      class={cn("mx-auto w-full max-w-[1232px] px-4", props.class)}
    />
  );
}
