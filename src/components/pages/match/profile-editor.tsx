import { For, Show, createSignal, createUniqueId } from "solid-js";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useT, type MessageKey } from "@/i18n";

/** Chips the person takes out with a press and adds with the field under them. */
export function ChipList(props: {
  label: MessageKey;
  hint: MessageKey;
  add: MessageKey;
  items: { id: string | number; name: string }[];
  /** Names to choose from, any text counts without them. */
  choices?: string[];
  onRemove: (id: string | number) => void;
  /** Whether the text was taken. */
  onAdd: (text: string) => boolean;
}) {
  const t = useT();
  const id = createUniqueId();
  const [text, setText] = createSignal("");
  const [unknown, setUnknown] = createSignal(false);
  const add = () => {
    const value = text().trim();
    if (!value) return;
    const taken = props.onAdd(value);
    setUnknown(!taken);
    if (taken) setText("");
  };
  return (
    <div class="flex flex-col gap-2">
      <FieldLabel for={id}>{t(props.label)}</FieldLabel>
      <p class="text-[13px]/5 text-muted-foreground">{t(props.hint)}</p>
      <div class="flex flex-wrap gap-2">
        <For each={props.items}>
          {(item) => (
            <Button
              variant="chip-active"
              size="chip"
              aria-label={t("MATCH.REMOVE", { name: item.name })}
              onClick={() => props.onRemove(item.id)}
            >
              {item.name}
              <span class="icon-[lucide--x] size-3.5" aria-hidden="true" />
            </Button>
          )}
        </For>
      </div>
      <form
        class="flex max-w-90 gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        <Input
          id={id}
          value={text()}
          maxlength={80}
          list={props.choices ? `${id}-list` : undefined}
          autocomplete="off"
          onInput={(event) => {
            setText(event.currentTarget.value);
            setUnknown(false);
          }}
        />
        <Button type="submit" variant="chip" size="chip" class="h-9">
          {t(props.add)}
        </Button>
        <Show when={props.choices}>
          {(choices) => (
            <datalist id={`${id}-list`}>
              <For each={choices()}>{(name) => <option value={name} />}</For>
            </datalist>
          )}
        </Show>
      </form>
      <Show when={unknown()}>
        <p role="alert" class="text-[13px]/5 text-destructive">
          {t("MATCH.UNKNOWN_SKILL")}
        </p>
      </Show>
    </div>
  );
}
