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

/** Jobright's applied toolbar, search and Export, plus our status chips with counts. */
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
    <div class="mb-4 flex flex-col gap-2">
      <div class="flex items-center gap-2">
        <InputGroup variant="chip" class="w-61">
          <InputGroupInput
            type="search"
            value={props.query}
            onInput={(event) => props.onQuery(event.currentTarget.value)}
            placeholder={t("APPLICATIONS.SEARCH")}
          />
          <InputGroupAddon>
            <span
              class="icon-[lucide--search] size-4 text-foreground"
              aria-hidden="true"
            />
          </InputGroupAddon>
        </InputGroup>
        <Button
          variant="chip"
          size="chip"
          class="ml-auto text-muted-foreground"
          onClick={() => props.onExport()}
        >
          <span
            class="icon-[lucide--download] size-4 text-foreground"
            aria-hidden="true"
          />
          {t("APPLICATIONS.EXPORT")}
        </Button>
      </div>
      <ToggleGroup
        variant="chip"
        size="sm"
        spacing={1}
        class="flex-wrap"
        value={[props.filter]}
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
    </div>
  );
}
