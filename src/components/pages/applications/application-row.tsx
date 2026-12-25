import { For, Show, createSignal, createUniqueId } from "solid-js";
import { ConfirmAction } from "@/components/elements/feedback/confirm-action";
import { CompanyTile } from "@/components/elements/job/company-tile";
import { AddApplication } from "@/components/pages/applications/add-application";
import { AddStep } from "@/components/pages/applications/add-step";
import {
  ApplicationNote,
  UNSAVED_NOTES,
} from "@/components/pages/applications/application-note";
import { ApplicationTrack } from "@/components/pages/applications/application-track";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DateInput } from "@/components/ui/date-input";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { STATUSES, STATUS_LABELS, STATUS_TINTS } from "@/lib/config/constants";
import {
  ApplicationStatus,
  Direction,
  type ApplicationDetail,
} from "@/openapi";
import { cn } from "@/lib/utils/cn";
import { isOpen, isOverdue } from "@/lib/utils/applications";
import { sourceName, formatDay } from "@/lib/utils/format";
import { jobParam, jobPath } from "@/lib/utils/slug";

/** One tracked application: its stage, its steps as a time line, the note, and a quiet line of actions. */
export function ApplicationRow(props: { application: ApplicationDetail }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const collections = useCollections();
  const a = () => props.application;
  const [editing, setEditing] = createSignal(() => UNSAVED_NOTES.has(a().id));
  const followUpId = createUniqueId();
  const statuses = () =>
    STATUSES.map((status) => ({
      value: status,
      label: t(STATUS_LABELS[status]),
    }));
  // The focus moves on to a neighbour, it was inside the row that goes away.
  const remove = () => {
    const row = document.getElementById(`application-${a().id}`);
    const next = row?.nextElementSibling ?? row?.previousElementSibling;
    collections.remove(a().id);
    setTimeout(() =>
      (next ?? document.querySelector("main"))
        ?.querySelector<HTMLElement>("a, button, input")
        ?.focus(),
    );
  };
  const inbound = () => a().direction === Direction.inbound;
  const hasFollowUp = () => isOpen(a().status) || a().follow_up !== null;
  // A listed job opens its page, any other the employer's ad.
  const draft = () => a().status === ApplicationStatus.draft;
  const link = () => {
    const job = a().job;
    if (job) return href(jobPath(job), { id: jobParam(job) });
    const url = a().url;
    return url && /^https?:\/\//i.test(url) ? url : undefined;
  };
  const facts = () => {
    const source = a().source ?? a().job?.source;
    return [
      a().company ??
        (source && t("JOB.VIA", { source: sourceName(source, t) })),
      a().location,
      a().pay_text,
      !draft() &&
        t(inbound() ? "APPLICATIONS.RECEIVED_ON" : "APPLICATIONS.APPLIED_ON", {
          date: formatDay(a().applied_at ?? a().created_at, locale()),
        }),
    ]
      .filter(Boolean)
      .join(" · ");
  };
  return (
    <Card
      role="article"
      variant="flat"
      class="scroll-mt-20 gap-4 p-4"
      id={`application-${a().id}`}
    >
      <div class="flex flex-wrap items-start gap-3">
        <Show
          when={a().job}
          fallback={
            <div class="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
              <span
                class={
                  inbound()
                    ? "icon-[lucide--inbox] size-5"
                    : "icon-[lucide--briefcase] size-5"
                }
                aria-hidden="true"
              />
            </div>
          }
        >
          {(job) => <CompanyTile job={job()} size="sm" />}
        </Show>
        <div class="min-w-0 flex-1 max-sm:basis-[calc(100%-3.5rem)]">
          <Show
            when={link()}
            fallback={
              <span class="line-clamp-2 text-base/5 font-semibold wrap-anywhere">
                {a().title}
              </span>
            }
          >
            {(url) => (
              <a
                href={url()}
                target={a().job ? undefined : "_blank"}
                rel={a().job ? undefined : "noopener noreferrer"}
                class="line-clamp-2 text-base/5 font-semibold wrap-anywhere hover:underline"
              >
                {a().title}
              </a>
            )}
          </Show>
          <p class="mt-1 line-clamp-4 text-[13px]/4.5 wrap-anywhere text-muted-foreground">
            {facts()}
          </p>
        </div>
        <Select
          value={a().status}
          items={statuses()}
          onValueChange={(value) => {
            const next = STATUSES.find((status) => status === value);
            if (next) collections.update(a().id, { status: next });
          }}
        >
          <SelectTrigger
            size="sm"
            variant="status"
            class={cn("max-sm:ml-13", STATUS_TINTS[a().status])}
            aria-label={t("APPLICATIONS.STATUS")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <For each={statuses()}>
              {(status) => (
                <SelectItem value={status.value} variant="tint">
                  {status.label}
                </SelectItem>
              )}
            </For>
          </SelectContent>
        </Select>
      </div>
      <ApplicationTrack application={a()} />
      <Show
        when={editing()}
        fallback={
          <Show when={a().note}>
            <p class="rounded-lg bg-muted px-3 py-2 text-[13px]/5 wrap-anywhere whitespace-pre-line">
              {a().note}
            </p>
          </Show>
        }
      >
        <ApplicationNote application={a()} />
      </Show>
      <div class="flex flex-wrap items-center gap-x-1 gap-y-2 border-t pt-3">
        <Show when={hasFollowUp()}>
          <Field
            orientation="horizontal"
            class="mr-2 w-auto gap-2 max-sm:mr-0 max-sm:basis-full"
          >
            <FieldLabel
              for={followUpId}
              class={
                isOverdue(a())
                  ? "text-[13px] leading-normal font-medium"
                  : "text-[13px] leading-normal font-normal text-muted-foreground"
              }
            >
              {t(
                isOverdue(a())
                  ? "APPLICATIONS.OVERDUE"
                  : "APPLICATIONS.FOLLOW_UP",
              )}
            </FieldLabel>
            <DateInput
              id={followUpId}
              class={isOverdue(a()) ? "bg-info/10 ring-info/50" : ""}
              value={a().follow_up ?? ""}
              placeholder={t("APPLICATIONS.NO_DATE")}
              onChange={(value) =>
                collections.update(a().id, { follow_up: value || null })
              }
            />
          </Field>
        </Show>
        <div
          class={[
            "flex items-center gap-1 max-sm:-ml-2.5",
            !hasFollowUp() && "-ml-2.5",
          ]}
        >
          <AddStep id={a().id} />
          <Button
            variant="ghost"
            size="sm"
            class="text-[13px]"
            aria-expanded={editing() ? "true" : "false"}
            aria-label={t(
              editing()
                ? "APPLICATIONS.NOTE_DONE"
                : a().note
                  ? "APPLICATIONS.NOTE_EDIT"
                  : "APPLICATIONS.NOTE_ADD",
            )}
            onClick={() => setEditing(!editing())}
          >
            <span
              class={[
                editing()
                  ? "icon-[lucide--check]"
                  : a().note
                    ? "icon-[lucide--notebook-pen]"
                    : "icon-[lucide--plus]",
                "size-4",
              ]}
              aria-hidden="true"
            />
            {t(editing() ? "APPLICATIONS.NOTE_DONE" : "APPLICATIONS.NOTE")}
          </Button>
        </div>
        <div class="ml-auto flex text-muted-foreground">
          <Show when={!draft() || !a().job}>
            <AddApplication application={a()} />
          </Show>
          <ConfirmAction
            variant="ghost"
            size="icon-sm"
            label={t("APPLICATIONS.REMOVE")}
            title={t("APPLICATIONS.REMOVE_TITLE")}
            text={t("APPLICATIONS.REMOVE_TEXT", { title: a().title })}
            confirm={t("APPLICATIONS.REMOVE")}
            onConfirm={remove}
          >
            <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
          </ConfirmAction>
        </div>
      </div>
    </Card>
  );
}
