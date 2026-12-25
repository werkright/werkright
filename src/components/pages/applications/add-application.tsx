import { useNavigate } from "@solidjs/router";
import { For, Show, createSignal, createUniqueId } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import { DateInput } from "@/components/ui/date-input";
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
import { useHref } from "@/i18n/routing";
import { MAX_FIELD } from "@/lib/config/constants";
import { dayOf, dayStamp, today } from "@/lib/utils/format";
import {
  ApplicationStatus,
  Direction,
  EventKind,
  type ApplicationDetail,
} from "@/openapi";

const TEXT_FIELDS: {
  name: "title" | "company" | "url" | "source";
  key: MessageKey;
}[] = [
  { name: "title", key: "APPLICATIONS.TITLE" },
  { name: "company", key: "APPLICATIONS.COMPANY" },
  { name: "url", key: "APPLICATIONS.URL" },
  { name: "source", key: "APPLICATIONS.SOURCE" },
];

/** The form of a job werkright does not list or an enquiry. With an application it corrects that one. */
export function AddApplication(props: { application?: ApplicationDetail }) {
  const t = useT();
  const href = useHref();
  const navigate = useNavigate();
  const collections = useCollections();
  const [open, setOpen] = createSignal(false);
  const [direction, setDirection] = createSignal<Direction>(Direction.outbound);
  const [date, setDate] = createSignal(today());
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal<MessageKey | null>(null);
  const formId = createUniqueId();
  const dateId = createUniqueId();
  // A listed job brings its own title, company and link, only the day can be wrong.
  const fields = () => (props.application?.job ? [] : TEXT_FIELDS);
  // It was never sent, so it has no day.
  const draft = () => props.application?.status === ApplicationStatus.draft;

  const change = (next: boolean) => {
    if (next) {
      const a = props.application;
      setDirection(a?.direction ?? Direction.outbound);
      setDate(a ? dayOf(a.applied_at ?? a.created_at).toString() : today());
      setError(null);
    }
    setOpen(next);
  };

  /** Moves the first step to the day in the form, the API keeps it apart from the date. */
  const moveStart = async (id: number) => {
    const start = collections.store.applications[String(id)]?.timeline.find(
      (e) => e.kind === EventKind.applied || e.kind === EventKind.received,
    );
    if (!start || dayOf(start.at).toString() === date()) return;
    await collections.addEvent(id, {
      // Before the noon of the other steps of that day.
      at: date() === today() ? dayStamp(date()) : `${date()}T11:59:59Z`,
      kind: start.kind,
      text: start.text,
    });
    collections.removeEvent(id, start.id);
  };

  const save = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    const value = (name: string) => {
      const v = data.get(name);
      return typeof v === "string" && v.trim() ? v.trim() : null;
    };
    const url = value("url");
    const input = {
      title: value("title"),
      company: value("company"),
      url: url && !/^https?:\/\//i.test(url) ? `https://${url}` : url,
      source: value("source"),
      applied_at: draft() ? null : date(),
    };
    const a = props.application;
    if (a?.job) await collections.save(a.id, { applied_at: date() });
    else if (!input.title) {
      setError("APPLICATIONS.TITLE_MISSING");
      form.querySelector<HTMLInputElement>("[name=title]")?.focus();
      return;
    } else if (a)
      await collections.save(a.id, { ...input, title: input.title });
    const id =
      a?.id ?? (await collections.add({ ...input, direction: direction() }));
    if (id === undefined) return;
    if (!draft()) await moveStart(id);
    setOpen(false);
    if (a) return;
    // A search or filter may hide the new entry.
    navigate(href("/applications"), { replace: true, scroll: false });
    setTimeout(() =>
      document
        .getElementById(`application-${id}`)
        ?.scrollIntoView({ block: "center" }),
    );
  };

  const submit = async (form: HTMLFormElement) => {
    setBusy(true);
    setError(null);
    try {
      await save(form);
    } catch {
      setError("APPLICATIONS.SAVE_FAILED");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open()} onOpenChange={change}>
      <Show
        when={props.application}
        fallback={
          <SheetTrigger
            render={(trigger) => (
              <Button {...trigger} variant="chip" size="chip" />
            )}
          >
            <span class="icon-[lucide--plus] size-4" aria-hidden="true" />
            {t("APPLICATIONS.ADD")}
          </SheetTrigger>
        }
      >
        <SheetTrigger
          aria-label={t("APPLICATIONS.EDIT")}
          render={(trigger) => (
            <Button {...trigger} variant="ghost" size="icon-sm" />
          )}
        >
          <span class="icon-[lucide--pencil] size-4" aria-hidden="true" />
        </SheetTrigger>
      </Show>
      <SheetContent
        closeLabel={t("APPLICATIONS.CANCEL")}
        class="overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle>
            {t(props.application ? "APPLICATIONS.EDIT" : "APPLICATIONS.ADD")}
          </SheetTitle>
          <SheetDescription class="wrap-anywhere">
            {props.application?.title ?? t("APPLICATIONS.ADD_TEXT")}
          </SheetDescription>
        </SheetHeader>
        <form
          id={formId}
          novalidate
          class="flex flex-col gap-4 px-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(event.currentTarget);
          }}
        >
          <Show when={!props.application}>
            <ToggleGroup
              variant="chip"
              size="sm"
              spacing={1}
              class="flex-wrap"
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
          </Show>
          <For each={fields()}>
            {(field) => {
              const id = createUniqueId();
              const required = field.name === "title";
              return (
                <Field>
                  <FieldLabel for={id}>
                    {t(field.key)}
                    {required && " *"}
                  </FieldLabel>
                  <Input
                    id={id}
                    name={field.name}
                    inputmode={field.name === "url" ? "url" : undefined}
                    maxlength={MAX_FIELD}
                    required={required}
                    aria-invalid={
                      required && error() === "APPLICATIONS.TITLE_MISSING"
                        ? "true"
                        : undefined
                    }
                    defaultValue={props.application?.[field.name] ?? ""}
                  />
                </Field>
              );
            }}
          </For>
          <Show when={!draft()}>
            <Field class="items-start">
              <FieldLabel for={dateId}>
                {t(
                  direction() === Direction.inbound
                    ? "APPLICATIONS.DATE_RECEIVED"
                    : "APPLICATIONS.DATE_APPLIED",
                )}
              </FieldLabel>
              <DateInput
                id={dateId}
                required
                class="h-9"
                value={date()}
                placeholder={t("APPLICATIONS.NO_DATE")}
                onChange={(value) => value && setDate(value)}
              />
            </Field>
          </Show>
        </form>
        <SheetFooter>
          <Show when={error()}>
            {(key) => (
              <p role="alert" class="text-[13px] text-destructive">
                {t(key())}
              </p>
            )}
          </Show>
          <Button
            type="submit"
            form={formId}
            size="sm"
            class="self-end"
            disabled={busy()}
          >
            {t("APPLICATIONS.SAVE")}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
