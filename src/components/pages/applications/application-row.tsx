import { Card } from "@/components/ui/card";
import { For, Show, createUniqueId } from "solid-js";
import { CompanyTile } from "@/components/elements/job/company-tile";
import { useCollections } from "@/components/provider/state/collections-provider";
import { ApplicationTimeline } from "@/components/pages/applications/application-timeline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { EVENT_KINDS, STATUSES, STATUS_LABELS } from "@/lib/config/constants";
import { Direction, type Application } from "@/openapi";
import { isOverdue } from "@/lib/utils/applications";
import { sourceName, formatDay } from "@/lib/utils/format";

const TRIGGER =
  "flex w-fit cursor-pointer items-center gap-1.5 rounded-sm text-[13px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50";

/** One tracked application: stage, follow up date, note, the timeline and remove. */
export function ApplicationRow(props: { application: Application }) {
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
  const lastKind = () =>
    EVENT_KINDS.find((e) => e.kind === a().last_event?.kind);
  // A listed job opens its page, any other the employer's ad.
  const link = () => {
    const job = a().job;
    if (job) return href("/jobs/:id", { id: job.id });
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
              <span class="block truncate text-base font-semibold">
                {a().title}
              </span>
            }
          >
            {(url) => (
              <a
                href={url()}
                target={a().job ? undefined : "_blank"}
                rel={a().job ? undefined : "noopener noreferrer"}
                class="block truncate text-base font-semibold hover:underline"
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
          <Show when={a().last_event}>
            {(event) => (
              <div class="mt-1 flex items-center gap-1.5 truncate text-[13px] text-muted-foreground">
                <span
                  class={`${lastKind()?.icon ?? "icon-[lucide--dot]"} size-3.5 shrink-0`}
                  aria-hidden="true"
                />
                <span class="truncate">
                  {formatDay(event().at, locale())}{" "}
                  {lastKind() ? t(lastKind()?.key ?? "EVENT.NOTE") : ""}
                  <Show when={event().text}>: {event().text}</Show>
                </span>
              </div>
            )}
          </Show>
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
          <Input
            id={followUpId}
            type="date"
            variant="chip"
            class="w-auto"
            value={a().follow_up ?? ""}
            onInput={(event) =>
              collections.update(a().id, {
                follow_up: event.currentTarget.value || null,
              })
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
        <Tooltip>
          <TooltipTrigger
            aria-label={t("APPLICATIONS.REMOVE")}
            render={(trigger) => (
              <Button
                {...trigger}
                variant="ghost"
                size="icon-sm"
                onClick={() => collections.remove(a().id)}
              />
            )}
          >
            <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
          </TooltipTrigger>
          <TooltipContent>{t("APPLICATIONS.REMOVE")}</TooltipContent>
        </Tooltip>
      </div>
      <div class="flex flex-wrap gap-x-5 gap-y-2">
        <Collapsible defaultOpen={a().note !== ""} class="min-w-0 flex-1">
          <CollapsibleTrigger class={TRIGGER}>
            <span
              class="icon-[lucide--notebook-pen] size-4"
              aria-hidden="true"
            />
            {t("APPLICATIONS.NOTE")}
          </CollapsibleTrigger>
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
        <Collapsible class="w-full">
          <CollapsibleTrigger class={TRIGGER}>
            <span class="icon-[lucide--history] size-4" aria-hidden="true" />
            {t("APPLICATIONS.TIMELINE")}
            <Show when={a().events}>
              {(n) => (
                <Badge variant="mint" size="tag">
                  {n()}
                </Badge>
              )}
            </Show>
          </CollapsibleTrigger>
          <CollapsibleContent class="pt-2">
            <Show
              when={collections.me() && a().id > 0}
              fallback={
                <p class="text-[13px] text-muted-foreground">
                  {t("APPLICATIONS.SIGN_IN_TIMELINE")}
                </p>
              }
            >
              <ApplicationTimeline id={a().id} />
            </Show>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </Card>
  );
}
