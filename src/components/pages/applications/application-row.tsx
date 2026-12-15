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
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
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
    <article class="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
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
        <label class="flex items-center gap-2 text-[13px] text-muted-foreground">
          {t("APPLICATIONS.FOLLOW_UP")}
          <Input
            type="date"
            class="h-8! w-auto!"
            value={a().followUp}
            onChange={(event) =>
              collections.update(a().job.id, {
                followUp: event.currentTarget.value,
              })
            }
          />
        </label>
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
        <Button
          variant="ghost"
          size="icon-sm"
          title={t("APPLICATIONS.REMOVE")}
          aria-label={t("APPLICATIONS.REMOVE")}
          onClick={() => collections.remove(a().job.id)}
        >
          <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
        </Button>
      </div>
      <Collapsible open={a().note !== ""}>
        <CollapsibleTrigger>
          <span class="icon-[lucide--notebook-pen] size-4" aria-hidden="true" />
          {t("APPLICATIONS.NOTE")}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Textarea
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
    </article>
  );
}
