import { AlertDialog as Base } from "@werkright/solid-base-ui/alert-dialog";
import { omit } from "solid-js";
import { buttonVariants, type ButtonSize, type ButtonVariant } from "./button";

type ButtonLook = {
  class?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export const AlertDialog = Base.Root;

export function AlertDialogTrigger(
  props: Omit<Base.Trigger.Props, "class"> & ButtonLook,
) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <Base.Trigger
      data-slot="alert-dialog-trigger"
      {...rest}
      class={[buttonVariants(props.variant, props.size), props.class]}
    />
  );
}

export function AlertDialogContent(
  props: Omit<Base.Popup.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <Base.Portal>
      <Base.Backdrop class="fixed inset-0 isolate z-50 bg-black/10 supports-backdrop-filter:backdrop-blur-xs" />
      <Base.Popup
        data-slot="alert-dialog-content"
        {...rest}
        class={[
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-xs -translate-x-1/2 -translate-y-1/2 gap-6 rounded-xl bg-popover p-6 text-popover-foreground ring-1 ring-foreground/10 outline-none sm:max-w-lg",
          props.class,
        ]}
      />
    </Base.Portal>
  );
}

export function AlertDialogTitle(
  props: Omit<Base.Title.Props, "class"> & { class?: string },
) {
  const rest = omit(props, "class");
  return (
    <Base.Title
      data-slot="alert-dialog-title"
      {...rest}
      class={["text-lg font-medium", props.class]}
    />
  );
}

/** Cancel and confirm buttons, both close the dialog. */
export function AlertDialogClose(
  props: Omit<Base.Close.Props, "class"> & ButtonLook,
) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <Base.Close
      data-slot="alert-dialog-close"
      {...rest}
      class={[buttonVariants(props.variant, props.size), props.class]}
    />
  );
}
