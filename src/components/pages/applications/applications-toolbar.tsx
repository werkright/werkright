import { For } from "solid-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { useT } from "@/i18n";
import { STATUSES, STATUS_LABELS } from "@/lib/config/constants";
import type { ApplicationStatus } from "@/openapi/model";

/** Search, status filter with counts and CSV export above the tracker. */
export function ApplicationsToolbar(props: {
  query: string;
  onQuery: (value: string) => void;
  filter: ApplicationStatus | "all";
  onFilter: (value: ApplicationStatus | "all") => void;
  total: number;
  count: (status: ApplicationStatus) => number;
  onExport: () => void;
}) {
  const t = useT();
  const pick = (value: string[]) =>
    props.onFilter(STATUSES.find((s) => s === value[0]) ?? "all");
  return (
    <div class="flex flex-wrap items-center gap-2">
      <div class="relative w-full sm:w-64">
        <span
          class="pointer-events-none absolute top-1/2 left-2.5 icon-[lucide--search] size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={props.query}
          onInput={(event) => props.onQuery(event.currentTarget.value)}
          placeholder={t("APPLICATIONS.SEARCH")}
          class="h-8! pl-8!"
        />
      </div>
      <ToggleGroup
        value={[props.filter === "all" ? "all" : props.filter]}
        onValueChange={pick}
      >
        <Toggle value="all" variant="outline" size="sm">
          {t("APPLICATIONS.ALL")}
          <span class="text-muted-foreground">{props.total}</span>
        </Toggle>
        <For each={STATUSES}>
          {(status) => (
            <Toggle value={status} variant="outline" size="sm">
              {t(STATUS_LABELS[status])}
              <span class="text-muted-foreground">{props.count(status)}</span>
            </Toggle>
          )}
        </For>
      </ToggleGroup>
      <Button
        variant="ghost"
        size="sm"
        class="ml-auto"
        onClick={() => props.onExport()}
      >
        <span class="icon-[lucide--download] size-4" aria-hidden="true" />
        {t("APPLICATIONS.EXPORT")}
      </Button>
    </div>
  );
}
