import { Field as BaseField } from "@werkright/solid-base-ui/field";
import { omit } from "solid-js";

const orientations = {
  vertical: "flex-col gap-1.5",
  horizontal: "flex-row items-center gap-2",
};

export function Field(
  props: Omit<BaseField.Root.Props, "class"> & {
    class?: string;
    orientation?: keyof typeof orientations;
  },
) {
  const rest = omit(props, "class", "orientation");
  return (
    <BaseField.Root
      data-slot="field"
      data-orientation={props.orientation ?? "vertical"}
      {...rest}
      class={[
        "flex",
        orientations[props.orientation ?? "vertical"],
        props.class,
      ]}
    />
  );
}

export function FieldLabel(
  props: Omit<BaseField.Label.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <BaseField.Label
      data-slot="field-label"
      {...rest}
      class={[
        "flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:opacity-50",
        props.class,
      ]}
    />
  );
}
