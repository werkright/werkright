import { For, createSignal, createUniqueId } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useT, type MessageKey } from "@/i18n";
import { Direction } from "@/openapi";

const TEXT_FIELDS: {
  name: "title" | "company" | "url" | "source";
  key: MessageKey;
  type: string;
  required: boolean;
}[] = [
  { name: "title", key: "APPLICATIONS.TITLE", type: "text", required: true },
  {
    name: "company",
    key: "APPLICATIONS.COMPANY",
    type: "text",
    required: false,
  },
  { name: "url", key: "APPLICATIONS.URL", type: "url", required: false },
  { name: "source", key: "APPLICATIONS.SOURCE", type: "text", required: false },
];

/** A job werkright does not list or an enquiry, entered by hand. */
export function AddApplication() {
  const t = useT();
  const collections = useCollections();
  const [open, setOpen] = createSignal(false);
  const [direction, setDirection] = createSignal<Direction>(Direction.outbound);
  const [busy, setBusy] = createSignal(false);
  const formId = createUniqueId();

  const submit = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    const value = (name: string) => {
      const v = data.get(name);
      return typeof v === "string" && v.trim() ? v.trim() : null;
    };
    setBusy(true);
    await collections.add({
      direction: direction(),
      title: value("title"),
      company: value("company"),
      url: value("url"),
      source: value("source"),
    });
    setBusy(false);
    form.reset();
    setOpen(false);
  };

  return (
    <Sheet open={open()} onOpenChange={setOpen}>
      <SheetTrigger
        render={(trigger) => <Button {...trigger} variant="chip" size="chip" />}
      >
        <span class="icon-[lucide--plus] size-4" aria-hidden="true" />
        {t("APPLICATIONS.ADD")}
      </SheetTrigger>
      <SheetContent
        closeLabel={t("APPLICATIONS.CANCEL")}
        class="overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle>{t("APPLICATIONS.ADD_TITLE")}</SheetTitle>
          <SheetDescription>{t("APPLICATIONS.ADD_TEXT")}</SheetDescription>
        </SheetHeader>
        <form
          id={formId}
          class="flex flex-col gap-4 px-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(event.currentTarget);
          }}
        >
          <ToggleGroup
            variant="chip"
            size="sm"
            spacing={1}
            aria-label={t("APPLICATIONS.DIRECTION")}
            value={[direction()]}
            onValueChange={(value) =>
              setDirection(
                value[0] === Direction.inbound
                  ? Direction.inbound
                  : Direction.outbound,
              )
            }
          >
            <ToggleGroupItem value={Direction.outbound}>
              {t("APPLICATIONS.OUTBOUND")}
            </ToggleGroupItem>
            <ToggleGroupItem value={Direction.inbound}>
              {t("APPLICATIONS.INBOUND")}
            </ToggleGroupItem>
          </ToggleGroup>
          <For each={TEXT_FIELDS}>
            {(field) => {
              const id = createUniqueId();
              return (
                <Field>
                  <FieldLabel for={id}>{t(field.key)}</FieldLabel>
                  <Input
                    id={id}
                    name={field.name}
                    type={field.type}
                    required={field.required}
                  />
                </Field>
              );
            }}
          </For>
        </form>
        <SheetFooter class="flex-row justify-end">
          <Button type="submit" form={formId} size="sm" disabled={busy()}>
            {t("APPLICATIONS.SAVE")}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
