import { Toggle as TogglePrimitive } from "@werkright/solid-base-ui/toggle";
import { cva, type VariantProps } from "@/lib/utils/cn";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

const toggleVariants = cva(
  "hover:text-foreground aria-pressed:bg-muted focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive gap-1 rounded-md text-sm font-medium transition-[color,box-shadow] [&_svg:not([class*='size-'])]:size-4 group/toggle inline-flex items-center justify-center whitespace-nowrap outline-none hover:bg-muted focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-input hover:bg-muted border bg-transparent shadow-xs",
        // Jobright's round save and applied actions on job cards.
        soft: "rounded-full bg-muted hover:bg-foreground/8 aria-pressed:bg-brand/25",
        "soft-destructive":
          "rounded-full bg-muted hover:bg-foreground/8 aria-pressed:bg-destructive/15 aria-pressed:text-destructive",
        // Jobright's grey uppercase pill next to APPLY.
        pill: "rounded-full bg-muted text-[13px] font-bold uppercase hover:bg-foreground/8 aria-pressed:bg-brand/25",
        // Jobright's white filter chip, pressed in mint.
        chip: "rounded-lg bg-card text-[13px] font-normal ring-1 ring-border ring-inset aria-pressed:bg-brand/10 aria-pressed:ring-brand/40 aria-pressed:focus-visible:ring-ring/50 aria-[current=true]:bg-brand/10 aria-[current=true]:ring-brand/40 aria-[current=true]:focus-visible:ring-ring/50",
      },
      size: {
        default:
          "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-10 min-w-10 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        "icon-sm": "size-8",
        cta: "h-8 min-w-30 gap-1.5 px-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Toggle(
  props: Omit<TogglePrimitive.Props, "class"> &
    VariantProps<typeof toggleVariants> & { class?: string },
) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <TogglePrimitive
      data-slot="toggle"
      class={cn(
        toggleVariants({
          variant: props.variant ?? "default",
          size: props.size ?? "default",
          class: props.class,
        }),
      )}
      {...rest}
    />
  );
}

export { Toggle, toggleVariants };
