import type { JSX } from "@solidjs/web";
import { createUniqueId, type ParentProps } from "solid-js";
import { buttonVariants } from "./button";

/** shadcn dropdown item look, for the `<button>` or `<a>` inside a DropdownMenu. */
export const menuItemClass =
  "relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground [&_span]:shrink-0";

/**
 * Native popover anchored to its trigger with CSS anchor positioning: the
 * browser handles top layer, light dismiss and Escape. Picking an item closes it.
 */
export function DropdownMenu(
  props: ParentProps<{
    label: string;
    trigger: JSX.Element;
    align?: "start" | "end";
    class?: string;
  }>,
) {
  const id = `menu-${createUniqueId().replace(/[^\w-]/g, "")}`;
  return (
    <>
      <button
        type="button"
        popovertarget={id}
        aria-label={props.label}
        title={props.label}
        class={[
          buttonVariants("ghost", "icon-sm"),
          "[anchor-name:var(--anchor)]",
        ]}
        style={{ "--anchor": `--${id}` }}
      >
        {props.trigger}
      </button>
      <div
        id={id}
        popover
        role="menu"
        style={{ "--anchor": `--${id}` }}
        class={[
          "inset-auto m-0 mt-1 min-w-36 rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 [position-anchor:var(--anchor)] [position-try-fallbacks:flip-block]",
          props.align === "start"
            ? "[position-area:bottom_span-right]"
            : "[position-area:bottom_span-left]",
          props.class,
        ]}
        onClick={(event) => {
          if (
            event.target instanceof Element &&
            event.target.closest("[role=menuitem]")
          )
            event.currentTarget.hidePopover();
        }}
      >
        {props.children}
      </div>
    </>
  );
}
