import {
  Errored,
  For,
  Loading,
  Show,
  createMemo,
  createSignal,
  createUniqueId,
} from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useLocale, useT } from "@/i18n";
import { getApplicationDetail } from "@/lib/api/queries";
import { EVENT_KINDS } from "@/lib/config/constants";
import { formatDay, today } from "@/lib/utils/format";
import { EventKind, Origin, type ApplicationDetail } from "@/openapi";

/** The steps of one application, oldest first, and a form to add one. */
export function ApplicationTimeline(props: { id: number }) {
  const t = useT();
  const locale = useLocale();
  const collections = useCollections();
  const loaded = createMemo(() => getApplicationDetail(props.id));
  // The answer of the last added step is newer than the loaded query.
  const [latest, setLatest] = createSignal<ApplicationDetail | null>(null);
  const detail = () => latest() ?? loaded();
  const [kind, setKind] = createSignal<EventKind>(EventKind.message_in);
  const [date, setDate] = createSignal(today());
  const [text, setText] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const dateId = createUniqueId();
  const kinds = () =>
    EVENT_KINDS.map((e) => ({ value: e.kind, label: t(e.key) }));

  const add = async () => {
    setBusy(true);
    const at = Temporal.PlainDate.from(date())
      .toZonedDateTime({
        timeZone: Temporal.Now.timeZoneId(),
        plainTime: "12:00",
      })
      .toString({ timeZoneName: "never" });
    const next = await collections.addEvent(props.id, {
      at,
      kind: kind(),
      text: text().trim(),
    });
    if (next) setLatest(next);
    setText("");
    setBusy(false);
  };

  return (
    <div class="flex flex-col gap-3">
      <Errored fallback={null}>
        <Loading fallback={null}>
          <Show
            when={detail().timeline.length}
            fallback={
              <p class="text-[13px] text-muted-foreground">
                {t("APPLICATIONS.NO_EVENTS")}
              </p>
            }
          >
            <ol class="flex flex-col gap-2 border-l border-border pl-4">
              <For each={detail().timeline}>
                {(event) => {
                  const meta = () =>
                    EVENT_KINDS.find((e) => e.kind === event.kind);
                  return (
                    <li class="relative text-[13px]">
                      <span
                        class={`${meta()?.icon ?? "icon-[lucide--dot]"} absolute top-0.5 -left-5.5 size-3.5 bg-background text-muted-foreground`}
                        aria-hidden="true"
                      />
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="font-medium">
                          {t(meta()?.key ?? "EVENT.NOTE")}
                        </span>
                        <span class="text-muted-foreground">
                          {formatDay(event.at, locale())}
                        </span>
                        <Show when={event.origin === Origin.agent}>
                          <Badge variant="mint" size="tag">
                            {t("EVENT.BY_AGENT")}
                          </Badge>
                        </Show>
                      </div>
                      <Show when={event.text}>
                        <p class="whitespace-pre-line text-muted-foreground">
                          {event.text}
                        </p>
                      </Show>
                    </li>
                  );
                }}
              </For>
            </ol>
          </Show>
        </Loading>
      </Errored>
      <form
        class="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void add();
        }}
      >
        <Select
          value={kind()}
          items={kinds()}
          onValueChange={(value) => {
            const next = EVENT_KINDS.find((e) => e.kind === value);
            if (next) setKind(next.kind);
          }}
        >
          <SelectTrigger size="sm" aria-label={t("APPLICATIONS.EVENT_KIND")}>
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
        <Field orientation="horizontal" class="w-auto gap-2">
          <FieldLabel for={dateId} class="sr-only">
            {t("APPLICATIONS.EVENT_DATE")}
          </FieldLabel>
          <Input
            id={dateId}
            type="date"
            variant="chip"
            class="w-auto"
            required
            value={date()}
            onInput={(event) => setDate(event.currentTarget.value)}
          />
        </Field>
        <Textarea
          aria-label={t("APPLICATIONS.EVENT_TEXT")}
          placeholder={t("APPLICATIONS.EVENT_TEXT")}
          class="min-h-9 min-w-48 flex-1"
          rows={1}
          value={text()}
          onInput={(event) => setText(event.currentTarget.value)}
        />
        <Button type="submit" size="sm" disabled={busy()}>
          {t("APPLICATIONS.ADD_EVENT")}
        </Button>
      </form>
    </div>
  );
}
