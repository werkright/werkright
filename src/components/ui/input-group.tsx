import type { ComponentProps } from "@solidjs/web";
import { cva, type VariantProps } from "class-variance-authority";
import { omit } from "solid-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils/cn";

const inputGroupVariants = {
  default: "",
  // Jobright's round search field above the job list.
  search:
    "h-11 rounded-full bg-card dark:bg-card has-[>[data-align=inline-start]]:[&>input]:pl-3 *:data-[align=inline-start]:pl-4 [&>input]:text-[15px]",
  // Jobright's grey header search pill.
  pill: "h-8 rounded-full border-0 bg-foreground/4 shadow-none dark:bg-foreground/4 *:data-[align=inline-start]:pl-2.5 [&>input]:h-8 [&>input]:text-[13px]",
  // Jobright's white search field on collection pages.
  chip: "h-8 rounded-lg border-0 bg-card ring-1 ring-border ring-inset shadow-none dark:bg-card [&>input]:h-8 [&>input]:text-[13px]",
};

function InputGroup(
  props: Omit<ComponentProps<"div">, "class"> & {
    class?: string;
    variant?: keyof typeof inputGroupVariants;
  },
) {
  const rest = omit(props, "class", "variant");
  return (
    <div
      data-slot="input-group"
      role="group"
      class={cn(
        "border-input dark:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:border-ring has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/40 h-9 rounded-md border shadow-xs transition-[color,box-shadow] in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-3 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 group/input-group relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto",
        inputGroupVariants[props.variant ?? "default"],
        props.class,
      )}
      {...rest}
    />
  );
}

const inputGroupAddonVariants = cva(
  "text-muted-foreground h-auto gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4 flex cursor-text items-center justify-center select-none",
  {
    variants: {
      align: {
        "inline-start":
          "pl-2 has-[>button]:-ml-1 has-[>kbd]:ml-[-0.15rem] order-first",
        "inline-end":
          "pr-2 has-[>button]:-mr-1 has-[>kbd]:mr-[-0.15rem] order-last",
        "block-start":
          "px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2 order-first w-full justify-start",
        "block-end":
          "px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2 order-last w-full justify-start",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  },
);

function InputGroupAddon(
  props: Omit<ComponentProps<"div">, "class"> &
    VariantProps<typeof inputGroupAddonVariants> & { class?: string },
) {
  const rest = omit(props, "class", "align");
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={props.align ?? "inline-start"}
      class={cn(
        inputGroupAddonVariants({ align: props.align ?? "inline-start" }),
        props.class,
      )}
      onClick={(e) => {
        if (e.target instanceof Element && e.target.closest("button")) {
          return;
        }
        e.currentTarget.parentElement?.querySelector("input")?.focus();
      }}
      {...rest}
    />
  );
}

const inputGroupButtonVariants = cva(
  "gap-2 text-sm flex items-center shadow-none",
  {
    variants: {
      size: {
        xs: "h-6 gap-1 rounded-[calc(var(--radius)-5px)] px-1.5 [&>svg:not([class*='size-'])]:size-3.5",
        sm: "",
        "icon-xs":
          "size-6 rounded-[calc(var(--radius)-5px)] p-0 has-[>svg]:p-0",
        "icon-sm": "size-8 p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  },
);

function InputGroupButton(
  props: Omit<ComponentProps<typeof Button>, "size" | "type"> &
    VariantProps<typeof inputGroupButtonVariants> & {
      type?: "button" | "submit" | "reset";
    },
) {
  const rest = omit(props, "class", "type", "variant", "size");
  return (
    <Button
      type={props.type ?? "button"}
      data-size={props.size ?? "xs"}
      variant={props.variant ?? "ghost"}
      class={cn(
        inputGroupButtonVariants({ size: props.size ?? "xs" }),
        props.class,
      )}
      {...rest}
    />
  );
}

function InputGroupText(
  props: Omit<ComponentProps<"span">, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <span
      class={cn(
        "text-muted-foreground gap-2 text-sm [&_svg:not([class*='size-'])]:size-4 flex items-center [&_svg]:pointer-events-none",
        props.class,
      )}
      {...rest}
    />
  );
}

function InputGroupInput(props: ComponentProps<typeof Input>) {
  const rest = omit(props, "class");
  return (
    <Input
      data-slot="input-group-control"
      class={cn(
        "rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent flex-1",
        props.class,
      )}
      {...rest}
    />
  );
}

function InputGroupTextarea(props: ComponentProps<typeof Textarea>) {
  const rest = omit(props, "class");
  return (
    <Textarea
      data-slot="input-group-control"
      class={cn(
        "rounded-none border-0 bg-transparent py-2 shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent flex-1 resize-none",
        props.class,
      )}
      {...rest}
    />
  );
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
};
