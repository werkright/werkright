import { Card } from "@/components/ui/card";
import { Show } from "solid-js";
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
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip } from "@/components/ui/tooltip";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { STATUSES, STATUS_LABELS } from "@/lib/config/constants";
import type { Application } from "@/lib/types";
import { isOverdue } from "@/lib/utils/applications";
import { sourceName } from "@/lib/utils/format";

/** One tracked application: status, follow up date, note and remove. */
export function ApplicationRow(props: { application: Application }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const collections = useCollections();
  const a = () => props.application;
  const day = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(locale(), {
      dateStyle: "medium",
    });
  return (
    <Card as="article" class="flex flex-col gap-3 p-4">
      <div class="flex flex-wrap items-center gap-3">
        <CompanyTile job={a().job} size="sm" />
        <div class="min-w-0 flex-1">
          <a
            href={href("/jobs/:id", { id: a().job.id })}
            class="block truncate font-semibold hover:underline"
          >
            {a().job.title}
          </a>
          <div class="truncate text-[13px] text-muted-foreground">
            {a().job.company ?? sourceName(a().job.source)} ·{" "}
            {t("APPLICATIONS.APPLIED_ON", { date: day(a().appliedAt) })}
          </div>
        </div>
        <Show when={isOverdue(a())}>
          <Badge variant="info">{t("APPLICATIONS.OVERDUE")}</Badge>
        </Show>
        <Field orientation="horizontal" class="text-muted-foreground">
          <FieldLabel class="text-[13px]! leading-normal! font-normal!">
            {t("APPLICATIONS.FOLLOW_UP")}
          </FieldLabel>
          <Input
            type="date"
            size="sm"
            value={a().followUp}
            onValueChange={(value) =>
              collections.update(a().job.id, { followUp: value })
            }
          />
        </Field>
        <Select
          size="sm"
          class="w-40"
          value={a().status}
          aria-label={t("APPLICATIONS.STATUS")}
          options={STATUSES.map((status) => ({
            value: status,
            label: t(STATUS_LABELS[status]),
          }))}
          onValueChange={(value) => {
            const next = STATUSES.find((status) => status === value);
            if (next) collections.update(a().job.id, { status: next });
          }}
        />
        <Tooltip
          label={t("APPLICATIONS.REMOVE")}
          render={(trigger) => (
            <Button
              {...trigger}
              variant="ghost"
              size="icon-sm"
              onClick={() => collections.remove(a().job.id)}
            >
              <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
            </Button>
          )}
        />
      </div>
      <Collapsible defaultOpen={a().note !== ""}>
        <CollapsibleTrigger>
          <span class="icon-[lucide--notebook-pen] size-4" aria-hidden="true" />
          {t("APPLICATIONS.NOTE")}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Textarea
            aria-label={t("APPLICATIONS.NOTE")}
            placeholder={t("APPLICATIONS.NOTE_PLACEHOLDER")}
            value={a().note}
            onValueChange={(note) => collections.update(a().job.id, { note })}
          />
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
