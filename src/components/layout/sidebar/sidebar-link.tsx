import { Show } from "solid-js";
import { buttonVariants } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";

/** One 32px sidebar row, an icon button with a tooltip in the rail. */
export function SidebarLink(props: {
  href: string;
  icon: string;
  label: string;
  rail: boolean;
  current?: boolean;
  count?: number;
  external?: boolean;
  /** Icon only at every width, like Jobright's footer icons. */
  compact?: boolean;
}) {
  const iconOnly = () => props.rail || props.compact;
  return (
    <Tooltip disabled={!iconOnly()}>
      <TooltipTrigger
        render={(trigger) => (
          <a
            {...trigger}
            href={props.href}
            target={props.external ? "_blank" : undefined}
            rel={props.external ? "noopener" : undefined}
            aria-current={props.current ? "page" : undefined}
            aria-label={iconOnly() ? props.label : undefined}
            class={cn(
              buttonVariants({ variant: "nav", size: "row" }),
              props.compact
                ? "size-8 justify-center px-0"
                : "justify-center px-0 wide:group-data-[collapsed=false]/sidebar:justify-start wide:group-data-[collapsed=false]/sidebar:px-2",
            )}
          />
        )}
      >
        <span class={[props.icon, "size-4"]} aria-hidden="true" />
        <Show when={!props.compact}>
          <span class="hidden flex-1 truncate wide:group-data-[collapsed=false]/sidebar:inline">
            {props.label}
          </span>
        </Show>
        <Show when={props.count}>
          {(n) => (
            <span class="hidden rounded-md bg-brand/20 px-1.5 text-[11px] leading-4 font-medium tabular-nums wide:group-data-[collapsed=false]/sidebar:inline">
              {n()}
            </span>
          )}
        </Show>
      </TooltipTrigger>
      <TooltipContent side="right" variant="pill">
        {props.label}
      </TooltipContent>
    </Tooltip>
  );
}
