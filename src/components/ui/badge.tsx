import { mergeProps } from "@werkright/solid-base-ui/merge-props";
import { useRender } from "@werkright/solid-base-ui/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
  "h-5 gap-1 rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium transition-all has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3! group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 [a]:hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 text-destructive dark:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
        success: "bg-success/15 text-success",
        brand: "bg-brand/15 text-foreground",
        info: "bg-info/15 text-foreground",
      },
      size: {
        default: "",
        // Jobright's tags in the job detail action bar.
        lg: "h-8 rounded-lg px-3 text-[13px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Badge(
  props: Omit<useRender.ComponentProps<"span">, "class"> &
    VariantProps<typeof badgeVariants> & { class?: string },
) {
  const rest = omit(props, "class", "variant", "size", "render", "children");
  return useRender({
    defaultTagName: "span",
    get props() {
      return mergeProps<Record<string, unknown>>(
        {
          class: cn(
            badgeVariants({
              variant: props.variant ?? "default",
              size: props.size ?? "default",
            }),
            props.class,
          ),
        },
        rest,
      );
    },
    get render() {
      return props.render;
    },
    get children() {
      return props.children;
    },
    state: () => ({
      slot: "badge",
      variant: props.variant ?? "default",
    }),
  });
}

export { Badge, badgeVariants };
