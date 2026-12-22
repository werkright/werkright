import { Button as ButtonPrimitive } from "@werkright/solid-base-ui/button";
import { cva, type VariantProps } from "@/lib/utils/cn";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  "focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-md border border-transparent bg-clip-padding text-sm font-medium focus-visible:ring-3 aria-invalid:ring-3 active:not-aria-[haspopup]:translate-y-px [&_svg:not([class*='size-'])]:size-4 group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 aria-expanded:bg-muted aria-expanded:text-foreground shadow-xs",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground dark:hover:bg-muted/50 aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive:
          "bg-destructive/10 hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/20 text-destructive focus-visible:border-destructive/40 dark:hover:bg-destructive/30",
        link: "text-primary underline-offset-4 hover:underline",
        // Jobright's mint action with an uppercase label.
        brand:
          "bg-brand font-bold text-brand-foreground uppercase hover:bg-brand/80",
        // Jobright's landing variants: the grey sign in pill, the outlined second hero action and the framed mint closing button.
        soft: "bg-foreground/4 text-foreground hover:bg-foreground/8",
        framed:
          "border-foreground bg-transparent text-foreground hover:bg-foreground/5",
        "brand-framed":
          "border-foreground bg-brand text-brand-foreground hover:bg-brand/80",
        // Jobright's white filter chip with a hairline inset border.
        chip: "bg-card font-normal ring-1 ring-border ring-inset hover:bg-accent aria-expanded:bg-accent",
        "chip-active":
          "bg-brand/10 font-normal ring-1 ring-brand/40 ring-inset hover:bg-brand/15",
        // Jobright's AI tool cards in the detail page's right column.
        tool: "bg-card text-left font-normal ring-1 ring-border ring-inset hover:bg-accent",
        "tool-active":
          "bg-linear-to-r from-brand/40 via-info/10 to-brand/40 text-left font-normal hover:from-brand/50",
        // Jobright's sidebar and settings rows.
        nav: "justify-start font-[420] hover:bg-accent aria-[current=page]:bg-selected group-has-data-pending/nav:aria-[current=page]:bg-transparent data-pending:bg-selected",
      },
      size: {
        default:
          "h-9 gap-1.5 px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-10 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-9",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-8 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md",
        "icon-lg": "size-10",
        // Jobright's pills for the landing header, hero, feature links, closing call to action, search and APPLY.
        "pill-sm": "h-9 gap-1.5 rounded-full px-6 text-[15px]",
        header: "h-9 min-w-30 rounded-[22px] px-4 text-sm uppercase",
        "header-sm": "h-7 rounded-2xl px-3 text-sm font-bold uppercase",
        hero: "h-9 min-w-42 rounded-[28px] px-5 text-sm font-semibold lg:h-14 lg:w-70 lg:px-16 lg:font-display lg:text-2xl lg:font-bold lg:uppercase",
        feature:
          "h-10 w-50 rounded-[28px] px-3 text-sm lg:h-12 lg:w-64 lg:text-xl",
        closing:
          "h-12 min-w-60 rounded-[36px] px-8 font-display text-2xl font-bold uppercase lg:h-16 lg:min-w-70 lg:px-12 lg:text-[32px] lg:leading-10",
        go: "h-12 w-20 rounded-[12px] px-4 text-base font-semibold uppercase",
        provider: "h-12 w-full gap-2 rounded-lg text-base",
        cta: "h-8 min-w-30 gap-1 rounded-full px-5 text-[13px]",
        chip: "h-8 gap-1.5 rounded-lg px-2.5 text-[13px]",
        row: "h-8 w-full gap-1.5 rounded-lg px-2 text-[13px]",
        "row-lg": "h-10 w-full gap-2 rounded-lg px-3 text-[13px] font-medium",
        block: "h-10 w-70 rounded-full text-[15px] font-semibold",
        tool: "h-auto w-full flex-col items-stretch gap-0.5 rounded-xl p-3 whitespace-normal",
        avatar: "size-9 overflow-hidden rounded-full p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button(
  props: Omit<ButtonPrimitive.Props, "class"> &
    VariantProps<typeof buttonVariants> & { class?: string },
) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <ButtonPrimitive
      data-slot="button"
      class={cn(
        buttonVariants({
          variant: props.variant ?? "default",
          size: props.size ?? "default",
          class: props.class,
        }),
      )}
      {...rest}
    />
  );
}

export { Button, buttonVariants };
