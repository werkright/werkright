import type { JSX } from "@solidjs/web";
import { Field as BaseField } from "solid-base-ui/field";
import { omit } from "solid-js";

export function Field(
  props: JSX.IntrinsicElements["div"] & {
    invalid?: boolean;
    disabled?: boolean;
  },
) {
  const rest = omit(props, "class");
  return (
    <BaseField.Root
      data-slot="field"
      {...rest}
      class={["flex flex-col gap-1.5", props.class]}
    />
  );
}

export function FieldLabel(props: JSX.IntrinsicElements["label"]) {
  const rest = omit(props, "class");
  return (
    <BaseField.Label
      data-slot="field-label"
      {...rest}
      class={[
        "flex items-center gap-2 text-sm leading-none font-medium select-none",
        props.class,
      ]}
    />
  );
}

export function FieldDescription(props: JSX.IntrinsicElements["p"]) {
  const rest = omit(props, "class");
  return (
    <BaseField.Description
      data-slot="field-description"
      {...rest}
      class={["text-sm text-muted-foreground", props.class]}
    />
  );
}
