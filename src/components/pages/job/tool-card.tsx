import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/** Jobright's tool card, icon, title, muted line and a chevron, the first one shimmering in mint. */
export function ToolCard(props: {
  href: string;
  icon: string;
  title: string;
  text: string;
  active?: boolean;
  external?: boolean;
}) {
  return (
    <a
      href={props.href}
      target={props.external ? "_blank" : undefined}
      rel={props.external ? "noopener" : undefined}
      class={cn(
        buttonVariants({
          variant: props.active ? "tool-active" : "tool",
          size: "tool",
        }),
      )}
    >
      <span class="flex items-center justify-between">
        <span class={[props.icon, "size-4"]} aria-hidden="true" />
        <span class="icon-[lucide--chevron-right] size-4" aria-hidden="true" />
      </span>
      <span class="mt-2.5 text-sm leading-[18px] font-semibold">
        {props.title}
      </span>
      <span class="text-[13px] leading-4 text-muted-foreground">
        {props.text}
      </span>
    </a>
  );
}
