import { createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

/** A button whose action runs only after the person confirms it in a dialog, for what cannot be undone. */
export function ConfirmAction(props: {
  /** The trigger's content, an icon or a label. */
  children: JSX.Element;
  /** The trigger's accessible name when it shows only an icon. */
  label?: string;
  variant: "ghost" | "chip" | "destructive";
  size: "icon-sm" | "chip";
  title: string;
  text: string;
  confirm: string;
  onConfirm: () => void;
}) {
  const t = useT();
  const [open, setOpen] = createSignal(false);
  return (
    <AlertDialog open={open()} onOpenChange={setOpen}>
      <AlertDialogTrigger
        aria-label={props.label}
        render={(trigger) => (
          <Button {...trigger} variant={props.variant} size={props.size} />
        )}
      >
        {props.children}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{props.title}</AlertDialogTitle>
          <AlertDialogDescription>{props.text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("COMMON.CANCEL")}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              props.onConfirm();
              setOpen(false);
            }}
          >
            {props.confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
