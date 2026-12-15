import type { JSX } from "@solidjs/web";
import { Menu } from "solid-base-ui/menu";
import { omit, type ParentProps } from "solid-js";
import { buttonVariants, type ButtonSize } from "./button";

export const DropdownMenu = Menu.Root;

export function DropdownMenuTrigger(
  props: JSX.IntrinsicElements["button"] & { size?: ButtonSize },
) {
  const rest = omit(props, "class", "size");
  return (
    <Menu.Trigger
      data-slot="dropdown-menu-trigger"
      {...rest}
      class={[buttonVariants("ghost", props.size ?? "icon-sm"), props.class]}
    />
  );
}

export function DropdownMenuContent(
  props: ParentProps<{
    class?: string;
    align?: "start" | "center" | "end";
    side?: "top" | "bottom";
    sideOffset?: number;
  }>,
) {
  return (
    <Menu.Positioner
      side={props.side}
      align={props.align ?? "end"}
      sideOffset={props.sideOffset}
    >
      <Menu.Popup
        data-slot="dropdown-menu-content"
        class={[
          "min-w-36 rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10",
          props.class,
        ]}
      >
        {props.children}
      </Menu.Popup>
    </Menu.Positioner>
  );
}

const itemClass =
  "relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_span]:shrink-0";

export function DropdownMenuItem(props: JSX.IntrinsicElements["button"]) {
  const rest = omit(props, "class");
  return (
    <Menu.Item
      data-slot="dropdown-menu-item"
      {...rest}
      class={[itemClass, props.class]}
    />
  );
}

export function DropdownMenuLinkItem(props: JSX.IntrinsicElements["a"]) {
  const rest = omit(props, "class");
  return (
    <Menu.LinkItem
      data-slot="dropdown-menu-item"
      {...rest}
      class={[itemClass, props.class]}
    />
  );
}

export function DropdownMenuSeparator(props: JSX.IntrinsicElements["div"]) {
  const rest = omit(props, "class");
  return (
    <Menu.Separator
      data-slot="dropdown-menu-separator"
      {...rest}
      class={["-mx-1 my-1 h-px bg-border", props.class]}
    />
  );
}
