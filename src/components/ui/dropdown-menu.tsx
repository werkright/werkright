import { Menu } from "@werkright/solid-base-ui/menu";
import type { Separator } from "@werkright/solid-base-ui/separator";
import { omit } from "solid-js";
import { buttonVariants, type ButtonSize } from "./button";

export const DropdownMenu = Menu.Root;

export function DropdownMenuTrigger(
  props: Omit<Menu.Trigger.Props, "class"> & {
    class?: string;
    size?: ButtonSize;
  },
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
  props: Omit<Menu.Popup.Props, "class"> &
    Pick<Menu.Positioner.Props, "side" | "align" | "sideOffset"> & {
      class?: string;
    },
) {
  const rest = omit(props, "class", "side", "align", "sideOffset");
  return (
    <Menu.Portal>
      <Menu.Positioner
        class="z-50 outline-none"
        side={props.side ?? "bottom"}
        align={props.align ?? "end"}
        sideOffset={props.sideOffset ?? 4}
      >
        <Menu.Popup
          data-slot="dropdown-menu-content"
          {...rest}
          class={[
            "min-w-36 rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none",
            props.class,
          ]}
        />
      </Menu.Positioner>
    </Menu.Portal>
  );
}

const itemClass =
  "relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_span]:shrink-0";

export function DropdownMenuItem(
  props: Omit<Menu.Item.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <Menu.Item
      data-slot="dropdown-menu-item"
      {...rest}
      class={[itemClass, props.class]}
    />
  );
}

export function DropdownMenuLinkItem(
  props: Omit<Menu.LinkItem.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <Menu.LinkItem
      data-slot="dropdown-menu-item"
      {...rest}
      class={[itemClass, props.class]}
    />
  );
}

export function DropdownMenuSeparator(
  props: Omit<Separator.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <Menu.Separator
      data-slot="dropdown-menu-separator"
      {...rest}
      class={["-mx-1 my-1 h-px bg-border", props.class]}
    />
  );
}
