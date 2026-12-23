import { Tabs as TabsPrimitive } from "@werkright/solid-base-ui/tabs";
import { cva, type VariantProps } from "@/lib/utils/cn";
import { omit } from "solid-js";
import { cn } from "@/lib/utils/cn";

function Tabs(
  props: Omit<TabsPrimitive.Root.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class", "orientation");
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={props.orientation ?? "horizontal"}
      orientation={props.orientation ?? "horizontal"}
      class={cn("gap-2 group/tabs flex data-horizontal:flex-col", props.class)}
      {...rest}
    />
  );
}

const tabsListVariants = cva(
  "rounded-lg p-[3px] group-data-horizontal/tabs:h-9 data-[variant=line]:rounded-none group/tabs-list inline-flex w-fit items-center justify-center text-muted-foreground group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
      },
      size: {
        default: "",
        // Jobright's detail tabs, 16px semibold with 40px between them.
        lg: "group-data-horizontal/tabs:h-14 gap-10 p-0 *:data-[slot=tabs-trigger]:px-0 *:data-[slot=tabs-trigger]:text-base *:data-[slot=tabs-trigger]:font-semibold",
        // Jobright's plain text tabs on collection pages.
        text: "-m-1 max-w-[calc(100%+0.5rem)] justify-start overflow-x-auto [scrollbar-width:none] group-data-horizontal/tabs:h-10 gap-3 sm:gap-8 p-1 *:data-[slot=tabs-trigger]:flex-none *:data-[slot=tabs-trigger]:px-0 *:data-[slot=tabs-trigger]:text-[15px] *:data-[slot=tabs-trigger]:after:hidden",
        // Jobright's settings modal nav, 40px rows with a grey selection.
        nav: "w-full gap-1 bg-transparent p-0 *:data-[slot=tabs-trigger]:h-10 *:data-[slot=tabs-trigger]:flex-none *:data-[slot=tabs-trigger]:gap-2 *:data-[slot=tabs-trigger]:rounded-lg *:data-[slot=tabs-trigger]:px-3 *:data-[slot=tabs-trigger]:text-[13px] *:data-[slot=tabs-trigger]:text-foreground *:data-[slot=tabs-trigger]:after:hidden *:data-[slot=tabs-trigger]:hover:bg-accent *:data-[slot=tabs-trigger]:data-active:bg-selected *:data-[slot=tabs-trigger]:data-active:shadow-none dark:*:data-[slot=tabs-trigger]:data-active:border-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function TabsList(
  props: Omit<TabsPrimitive.List.Props, "class"> &
    VariantProps<typeof tabsListVariants> & { class?: string },
) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={props.variant ?? "default"}
      class={cn(
        tabsListVariants({
          variant: props.variant ?? "default",
          size: props.size ?? "default",
        }),
        props.class,
      )}
      {...rest}
    />
  );
}

function TabsTrigger(
  props: Omit<TabsPrimitive.Tab.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      class={cn(
        "gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg:not([class*='size-'])]:size-4 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        props.class,
      )}
      {...rest}
    />
  );
}

function TabsContent(
  props: Omit<TabsPrimitive.Panel.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      class={cn(
        "text-sm flex-1 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
        props.class,
      )}
      {...rest}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
