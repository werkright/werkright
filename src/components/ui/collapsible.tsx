import type { JSX } from "@solidjs/web";
import { Collapsible as Base } from "solid-base-ui/collapsible";
import { omit } from "solid-js";

export const Collapsible = Base.Root;

export function CollapsibleTrigger(props: JSX.IntrinsicElements["summary"]) {
  const rest = omit(props, "class");
  return (
    <Base.Trigger
      data-slot="collapsible-trigger"
      {...rest}
      class={[
        "flex w-fit cursor-pointer list-none items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden",
        props.class,
      ]}
    />
  );
}

export function CollapsibleContent(props: JSX.IntrinsicElements["div"]) {
  const rest = omit(props, "class");
  return (
    <Base.Panel
      data-slot="collapsible-content"
      {...rest}
      class={["pt-2", props.class]}
    />
  );
}
