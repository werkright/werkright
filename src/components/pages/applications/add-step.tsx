import { For, createSignal, createUniqueId } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import { DateInput } from "@/components/ui/date-input";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n";
import { EVENT_KINDS } from "@/lib/config/constants";
import { today } from "@/lib/utils/format";
import { EventKind } from "@/openapi";

/** A small button that opens the form for one more step of an application. */
export function AddStep(props: { id: number }) {
  const t = useT();
  const collections = useCollections();
  const [open, setOpen] = createSignal(false);
  const [kind, setKind] = createSignal<EventKind>(EventKind.message_in);
  const [date, setDate] = createSignal(today());
  const [text, setText] = createSignal("");
  const dateId = createUniqueId();
  const kinds = () =>
    EVENT_KINDS.map((e) => ({ value: e.kind, label: t(e.key) }));

  const add = async () => {
    const at = Temporal.PlainDate.from(date())
      .toZonedDateTime({
        timeZone: Temporal.Now.timeZoneId(),
        plainTime: "12:00",
      })
      .toString({ timeZoneName: "never" });
    await collections.addEvent(props.id, {
      at,
      kind: kind(),
      text: text().trim(),
    });
    setText("");
    setOpen(false);
  };

  return (
    <Popover open={open()} onOpenChange={setOpen}>
      <PopoverTrigger
        render={(trigger) => <Button {...trigger} variant="ghost" size="sm" />}
      >
        <span class="icon-[lucide--plus] size-4" aria-hidden="true" />
        {t("APPLICATIONS.ADD_EVENT")}
      </PopoverTrigger>
      <PopoverContent align="start" class="w-80">
        <PopoverTitle>{t("APPLICATIONS.ADD_EVENT")}</PopoverTitle>
        <form
          class="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void add();
          }}
        >
          <div class="flex gap-2">
            <Select
              value={kind()}
              items={kinds()}
              onValueChange={(value) => {
                const next = EVENT_KINDS.find((e) => e.kind === value);
                if (next) setKind(next.kind);
              }}
            >
              <SelectTrigger
                size="sm"
                class="flex-1"
                aria-label={t("APPLICATIONS.EVENT_KIND")}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <For each={kinds()}>
                  {(option) => (
                    <SelectItem value={option.value}>{option.label}</SelectItem>
                  )}
                </For>
              </SelectContent>
            </Select>
            <Field orientation="horizontal" class="w-auto">
              <FieldLabel for={dateId} class="sr-only">
                {t("APPLICATIONS.EVENT_DATE")}
              </FieldLabel>
              <DateInput
                id={dateId}
                required
                value={date()}
                placeholder={t("APPLICATIONS.NO_DATE")}
                onChange={setDate}
              />
            </Field>
          </div>
          <Textarea
            aria-label={t("APPLICATIONS.EVENT_TEXT")}
            placeholder={t("APPLICATIONS.EVENT_TEXT")}
            rows={2}
            value={text()}
            onInput={(event) => setText(event.currentTarget.value)}
          />
          <Button type="submit" size="sm" class="self-end">
            {t("APPLICATIONS.ADD_EVENT")}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
