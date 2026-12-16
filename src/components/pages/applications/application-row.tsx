import { Card } from "@/components/ui/card";
import { For, Show, createUniqueId } from "solid-js";
import { CompanyTile } from "@/components/elements/job/company-tile";
import { useCollections } from "@/components/provider/state/collections-provider";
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
import { STATUSES, STATUS_LABELS } from "@/lib/config/constants";
import type { Application } from "@/openapi/model";
import { isOverdue } from "@/lib/utils/applications";
import { sourceName } from "@/lib/utils/format";

/** One tracked application, status, follow up date, note and remove. */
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
  const day = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(locale(), {
      dateStyle: "medium",
    });
  return (
    <Card role="article" variant="flat" class="gap-3 p-4">
      <div class="flex flex-wrap items-center gap-3">
        <CompanyTile job={a().job} size="sm" />
        <div class="min-w-0 flex-1">
          <a
            href={href("/jobs/:id", { id: a().job.id })}
            class="block truncate text-base font-semibold hover:underline"
          >
            {a().job.title}
          </a>
          <div class="truncate text-[13px] text-muted-foreground">
            {a().job.company ?? sourceName(a().job.source)} ·{" "}
            {t("APPLICATIONS.APPLIED_ON", { date: day(a().applied_at) })}
          </div>
        </div>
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
              collections.update(a().job.id, {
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
            if (next) collections.update(a().job.id, { status: next });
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
                onClick={() => collections.remove(a().job.id)}
              />
            )}
          >
            <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
          </TooltipTrigger>
          <TooltipContent>{t("APPLICATIONS.REMOVE")}</TooltipContent>
        </Tooltip>
      </div>
      <Collapsible defaultOpen={a().note !== ""}>
        <CollapsibleTrigger class="flex w-fit cursor-pointer items-center gap-1.5 rounded-sm text-[13px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
          <span class="icon-[lucide--notebook-pen] size-4" aria-hidden="true" />
          {t("APPLICATIONS.NOTE")}
        </CollapsibleTrigger>
        <CollapsibleContent class="pt-2">
          <Textarea
            aria-label={t("APPLICATIONS.NOTE")}
            placeholder={t("APPLICATIONS.NOTE_PLACEHOLDER")}
            value={a().note}
            onInput={(event) =>
              collections.update(a().job.id, {
                note: event.currentTarget.value,
              })
            }
          />
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
