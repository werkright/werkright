import { Dynamic, type JSX } from "@solidjs/web";
import { omit } from "solid-js";

/** shadcn card with Jobright's 16px corners, as a block, article, section or form. */
export function Card(
  props: JSX.HTMLAttributes<HTMLElement> & {
    as?: "div" | "article" | "section" | "form";
    action?: string;
    method?: string;
  },
) {
  const rest = omit(props, "class", "as");
  return (
    <Dynamic
      component={props.as ?? "div"}
      data-slot="card"
      {...rest}
      class={[
        "rounded-2xl bg-card text-sm text-card-foreground shadow-xs ring-1 ring-foreground/10",
        props.class,
      ]}
    />
  );
}
