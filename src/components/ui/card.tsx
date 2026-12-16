import type { ComponentProps } from "@solidjs/web";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

type DivProps = Omit<ComponentProps<"div">, "class"> & { class?: string };

// Jobright's shadowless card with a hairline inset border.
const cardVariants = {
  default: "",
  flat: "rounded-2xl shadow-none ring-border ring-inset",
};

function Card(
  props: DivProps & {
    size?: "default" | "sm";
    variant?: keyof typeof cardVariants;
  },
) {
  const rest = omit(props, "class", "size", "variant");
  return (
    <div
      data-slot="card"
      data-size={props.size ?? "default"}
      class={cn(
        "ring-foreground/10 bg-card text-card-foreground gap-(--card-spacing) overflow-hidden rounded-xl py-(--card-spacing) text-sm shadow-xs ring-1 [--card-spacing:--spacing(6)] has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(4)] *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl group/card flex flex-col",
        cardVariants[props.variant ?? "default"],
        props.class,
      )}
      {...rest}
    />
  );
}

function CardHeader(props: DivProps) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-header"
      class={cn(
        "gap-1 rounded-t-xl px-(--card-spacing) [.border-b]:pb-(--card-spacing) group/card-header @container/card-header grid auto-rows-min items-start has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
        props.class,
      )}
      {...rest}
    />
  );
}

function CardTitle(props: DivProps) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-title"
      class={cn(
        "text-base leading-normal font-medium group-data-[size=sm]/card:text-sm",
        props.class,
      )}
      {...rest}
    />
  );
}

function CardDescription(props: DivProps) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-description"
      class={cn("text-muted-foreground text-sm", props.class)}
      {...rest}
    />
  );
}

function CardAction(props: DivProps) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-action"
      class={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        props.class,
      )}
      {...rest}
    />
  );
}

function CardContent(props: DivProps) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-content"
      class={cn("flex flex-col gap-3 px-(--card-spacing)", props.class)}
      {...rest}
    />
  );
}

function CardFooter(props: DivProps) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-footer"
      class={cn(
        "rounded-b-xl px-(--card-spacing) [.border-t]:pt-(--card-spacing) flex items-center",
        props.class,
      )}
      {...rest}
    />
  );
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
};
