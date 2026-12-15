import type { JSX } from "@solidjs/web";
import { Input as BaseInput } from "solid-base-ui/input";
import { Show, omit } from "solid-js";

const sizes = {
  sm: {
    field: "h-8 rounded-md text-sm",
    x: "px-2.5",
    icon: "pr-2.5 pl-8",
    at: "left-2.5",
  },
  default: {
    field: "h-9 rounded-md text-base md:text-sm",
    x: "px-2.5",
    icon: "pr-2.5 pl-8",
    at: "left-2.5",
  },
  /** Jobright's round search field on the job list. */
  search: {
    field: "h-11 rounded-full bg-card text-[15px]",
    x: "px-4",
    icon: "pr-4 pl-11",
    at: "left-4",
  },
};

const base =
  "w-full min-w-0 border border-input bg-input/30 py-1 shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-invalid:border-destructive data-invalid:ring-3 data-invalid:ring-destructive/20";

/** shadcn input on Base UI's Input, an optional leading icon replaces the input group markup. */
export function Input(
  props: Omit<JSX.IntrinsicElements["input"], "size"> & {
    size?: keyof typeof sizes;
    icon?: string;
  },
) {
  const rest = omit(props, "class", "size", "icon");
  const size = () => sizes[props.size ?? "default"];
  const field = () => (
    <BaseInput
      data-slot="input"
      {...rest}
      class={[
        base,
        size().field,
        props.icon ? size().icon : size().x,
        props.class,
      ]}
    />
  );
  return (
    <Show when={props.icon} fallback={field()}>
      {(icon) => (
        <span class="relative block w-full">
          <span
            class={[
              "pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
              size().at,
              icon(),
            ]}
            aria-hidden="true"
          />
          {field()}
        </span>
      )}
    </Show>
  );
}
