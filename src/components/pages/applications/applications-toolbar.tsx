import { For } from "solid-js";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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
      <InputGroup class="h-8 sm:w-64">
        <InputGroupInput
          type="search"
          value={props.query}
          onInput={(event) => props.onQuery(event.currentTarget.value)}
          placeholder={t("APPLICATIONS.SEARCH")}
        />
        <InputGroupAddon>
          <span class="icon-[lucide--search] size-4" aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>
      <ToggleGroup
        variant="outline"
        size="sm"
        spacing={1}
        class="flex-wrap"
        value={[props.filter === "all" ? "all" : props.filter]}
        onValueChange={pick}
      >
        <ToggleGroupItem value="all">
          {t("APPLICATIONS.ALL")}
          <span class="text-muted-foreground">{props.total}</span>
        </ToggleGroupItem>
        <For each={STATUSES}>
          {(status) => (
            <ToggleGroupItem value={status}>
              {t(STATUS_LABELS[status])}
              <span class="text-muted-foreground">{props.count(status)}</span>
            </ToggleGroupItem>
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
