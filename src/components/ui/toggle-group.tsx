import {
  ToggleGroup as BaseToggleGroup,
  type ToggleGroupProps,
} from "solid-base-ui/toggle-group";
import { omit } from "solid-js";

export function ToggleGroup(props: ToggleGroupProps) {
  const rest = omit(props, "class");
  return (
    <BaseToggleGroup
      data-slot="toggle-group"
      {...rest}
      class={["flex w-fit flex-wrap items-center gap-1", props.class]}
    />
  );
}
