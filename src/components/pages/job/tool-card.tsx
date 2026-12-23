import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/** Jobright's tool card, icon, title, muted line and a chevron. */
export function ToolCard(props: {
  href: string;
  icon: string;
  title: string;
  text: string;
}) {
  return (
    <a
      href={props.href}
      class={cn(buttonVariants({ variant: "tool", size: "tool" }))}
    >
      <span class="flex items-center justify-between">
        <span class={[props.icon, "size-4"]} aria-hidden="true" />
        <span class="icon-[lucide--chevron-right] size-4" aria-hidden="true" />
      </span>
      <span class="mt-2.5 text-sm/4.5 font-semibold">{props.title}</span>
      <span class="text-[13px]/4 text-muted-foreground">{props.text}</span>
    </a>
  );
}
