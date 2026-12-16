import { Collapsible as Base } from "@werkright/solid-base-ui/collapsible";
import { omit } from "solid-js";

export function Collapsible(props: Base.Root.Props) {
  return <Base.Root data-slot="collapsible" {...props} />;
}

export function CollapsibleTrigger(
  props: Omit<Base.Trigger.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <Base.Trigger
      data-slot="collapsible-trigger"
      {...rest}
      class={[
        "flex w-fit cursor-pointer items-center gap-1.5 rounded-sm text-[13px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
        props.class,
      ]}
    />
  );
}

export function CollapsibleContent(
  props: Omit<Base.Panel.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <Base.Panel
      data-slot="collapsible-content"
      {...rest}
      class={["pt-2", props.class]}
    />
  );
}
