import type { JSX } from "@solidjs/web";
import { Tooltip as Base } from "@werkright/solid-base-ui/tooltip";

/** Shares the open delay, the next tooltip opens at once while one is or just was open. */
export function TooltipProvider(props: Base.Provider.Props) {
  return <Base.Provider {...props} delay={props.delay ?? 0} />;
}

/**
 * Hover and focus hint for an icon only control. `label` is also its accessible name,
 * `render` gets the trigger props to spread on the control.
 */
export function Tooltip(props: {
  label: string;
  render: (props: Record<string, unknown>) => JSX.Element;
  side?: Base.Positioner.Props["side"];
}) {
  return (
    <Base.Root>
      <Base.Trigger aria-label={props.label} render={props.render} />
      <Base.Portal>
        <Base.Positioner
          class="isolate z-50"
          side={props.side ?? "top"}
          sideOffset={4}
        >
          <Base.Popup
            data-slot="tooltip-content"
            class="inline-flex w-fit max-w-xs items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background"
          >
            {props.label}
            <Base.Arrow class="z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-foreground data-[side=bottom]:top-1 data-[side=top]:-bottom-2.5" />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
