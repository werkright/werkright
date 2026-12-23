import { For, Show, createSignal, createUniqueId } from "solid-js";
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
import { EVENT_KINDS, MAX_NOTE } from "@/lib/config/constants";
import { dayStamp, today } from "@/lib/utils/format";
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

  const [failed, setFailed] = createSignal(false);
  const [busy, setBusy] = createSignal(false);

  const add = async () => {
    if (busy()) return;
    setBusy(true);
    setFailed(false);
    try {
      await collections.addEvent(props.id, {
        at: dayStamp(date()),
        kind: kind(),
        text: text().trim(),
      });
      setKind(EventKind.message_in);
      setDate(today());
      setText("");
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Popover open={open()} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={t("APPLICATIONS.ADD_EVENT")}
        render={(trigger) => (
          <Button {...trigger} variant="ghost" size="sm" class="text-[13px]" />
        )}
      >
        <span class="icon-[lucide--plus] size-4" aria-hidden="true" />
        {t("APPLICATIONS.EVENT_KIND")}
      </PopoverTrigger>
      <PopoverContent align="start" class="w-80 max-w-[calc(100vw-2rem)]">
        <PopoverTitle>{t("APPLICATIONS.ADD_EVENT")}</PopoverTitle>
        <form
          class="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void add();
          }}
        >
          <div class="flex flex-col gap-2">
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
                class="w-full"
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
            maxlength={MAX_NOTE}
            rows={2}
            value={text()}
            onInput={(event) => setText(event.currentTarget.value)}
          />
          <Show when={failed()}>
            <p role="alert" class="text-[13px] text-destructive">
              {t("APPLICATIONS.SAVE_FAILED")}
            </p>
          </Show>
          <Button type="submit" size="sm" class="self-end">
            {t("APPLICATIONS.ADD_EVENT")}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
