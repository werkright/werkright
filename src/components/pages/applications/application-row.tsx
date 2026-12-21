import { Card } from "@/components/ui/card";
import { For, Show, createUniqueId } from "solid-js";
import { CompanyTile } from "@/components/elements/job/company-tile";
import { ConfirmAction } from "@/components/elements/feedback/confirm-action";
import { useCollections } from "@/components/provider/state/collections-provider";
import { AddStep } from "@/components/pages/applications/add-step";
import { ApplicationTrack } from "@/components/pages/applications/application-track";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Field, FieldLabel } from "@/components/ui/field";
import { DateInput } from "@/components/ui/date-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { STATUSES, STATUS_LABELS } from "@/lib/config/constants";
import { Direction, type ApplicationDetail } from "@/openapi";
import { isOverdue } from "@/lib/utils/applications";
import { sourceName, formatDay } from "@/lib/utils/format";
import { jobParam, jobPath } from "@/lib/utils/slug";

const TRIGGER =
  "flex h-8 w-fit cursor-pointer items-center gap-1.5 rounded-md px-3 text-[13px] font-medium outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50";

/** One tracked application: stage, follow up date and remove, its steps as a time line, a note. */
export function ApplicationRow(props: { application: ApplicationDetail }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const collections = useCollections();
  const a = () => props.application;
  const followUpId = createUniqueId();
  const statuses = () =>
    STATUSES.map((status) => ({
      value: status,
      label: t(STATUS_LABELS[status]),
    }));
  const inbound = () => a().direction === Direction.inbound;
  const started = () => a().applied_at ?? a().created_at;
  // A listed job opens its page, any other the employer's ad.
  const link = () => {
    const job = a().job;
    if (job) return href(jobPath(job), { id: jobParam(job) });
    return a().url ?? undefined;
  };
  return (
    <Card role="article" variant="flat" class="gap-3 p-4">
      <div class="flex flex-wrap items-center gap-3">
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
        <div class="min-w-0 flex-1">
          <Show
            when={link()}
            fallback={
              <span class="line-clamp-2 text-base font-semibold">
                {a().title}
              </span>
            }
          >
            {(url) => (
              <a
                href={url()}
                target={a().job ? undefined : "_blank"}
                rel={a().job ? undefined : "noopener noreferrer"}
                class="line-clamp-2 text-base font-semibold hover:underline"
              >
                {a().title}
              </a>
            )}
          </Show>
          <div class="truncate text-[13px] text-muted-foreground">
            {a().company ?? sourceName(a().source ?? a().job?.source ?? "")} ·{" "}
            {t(
              inbound()
                ? "APPLICATIONS.RECEIVED_ON"
                : "APPLICATIONS.APPLIED_ON",
              {
                date: formatDay(started(), locale()),
              },
            )}
          </div>
        </div>
        <Show when={inbound()}>
          <Badge variant="info">{t("APPLICATIONS.ENQUIRY")}</Badge>
        </Show>
        <Show when={isOverdue(a())}>
          <Badge variant="info">{t("APPLICATIONS.OVERDUE")}</Badge>
        </Show>
        <Field
          orientation="horizontal"
          class="w-auto gap-2 text-muted-foreground"
        >
          <FieldLabel
            for={followUpId}
            class="text-[13px] leading-normal font-normal"
          >
            {t("APPLICATIONS.FOLLOW_UP")}
          </FieldLabel>
          <DateInput
            id={followUpId}
            value={a().follow_up ?? ""}
            placeholder={t("APPLICATIONS.NO_DATE")}
            onChange={(value) =>
              collections.update(a().id, { follow_up: value || null })
            }
          />
        </Field>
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
        <ConfirmAction
          variant="ghost"
          size="icon-sm"
          label={t("APPLICATIONS.REMOVE")}
          title={t("APPLICATIONS.REMOVE_TITLE")}
          text={t("APPLICATIONS.REMOVE_TEXT", { title: a().title })}
          confirm={t("APPLICATIONS.REMOVE")}
          onConfirm={() => collections.remove(a().id)}
        >
          <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
        </ConfirmAction>
      </div>
      <ApplicationTrack application={a()} />
      <Collapsible defaultOpen={a().note !== ""}>
        <div class="flex items-center gap-1 border-t pt-2">
          <AddStep id={a().id} />
          <CollapsibleTrigger class={TRIGGER}>
            <span
              class="icon-[lucide--notebook-pen] size-4"
              aria-hidden="true"
            />
            {t("APPLICATIONS.NOTE")}
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent class="pt-2">
          <Textarea
            aria-label={t("APPLICATIONS.NOTE")}
            placeholder={t("APPLICATIONS.NOTE_PLACEHOLDER")}
            value={a().note}
            onInput={(event) =>
              collections.update(a().id, {
                note: event.currentTarget.value,
              })
            }
          />
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
