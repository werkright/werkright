import { Field } from "@werkright/solid-base-ui/field";
import { omit } from "solid-js";

/** shadcn textarea on Base UI's Field.Control, so it joins a surrounding Field like Input does. */
export function Textarea(
  props: Omit<Field.Control.Props, "class" | "render"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <Field.Control
      data-slot="textarea"
      {...rest}
      class={[
        "flex field-sizing-content max-h-[50svh] min-h-16 w-full rounded-md border border-input bg-input/30 px-2.5 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        props.class,
      ]}
      render={(control) => <textarea {...control} />}
    />
  );
}
