import { For, Show } from "solid-js";
import { AddApplication } from "@/components/pages/applications/add-application";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useT } from "@/i18n";
import { STATUSES, STATUS_LABELS } from "@/lib/config/constants";
import type { RouteSearch } from "@/i18n/routing";

type Filter = RouteSearch<"/applications">["status"];

/** Jobright's applied toolbar, search and Export, plus add by hand and chips for the stages in use. */
export function ApplicationsToolbar(props: {
  query: string;
  onQuery: (value: string) => void;
  filter: Filter;
  onFilter: (value: Filter) => void;
  count: (filter: Filter) => number;
  onExport: () => void;
  /** Signed in users add applications by hand. */
  canAdd: boolean;
}) {
  const t = useT();
  // Only the filters in use, the stages after the due follow ups.
  const filters = () =>
    (["due", ...STATUSES] as const).filter(
      (f) => props.count(f) > 0 || f === props.filter,
    );
  const pick = (value: string[]) =>
    props.onFilter(filters().find((f) => f === value[0]) ?? "");
  return (
    <div class="mb-4 flex flex-col gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <InputGroup variant="chip" class="w-full sm:w-61">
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
        <Show when={props.canAdd}>
          <AddApplication />
        </Show>
        <Button
          variant="chip"
          size="chip"
          class="ml-auto"
          aria-label={t("APPLICATIONS.EXPORT")}
          onClick={() => props.onExport()}
        >
          <span
            class="icon-[lucide--download] size-4 text-foreground"
            aria-hidden="true"
          />
          <span class="max-sm:hidden">{t("APPLICATIONS.EXPORT")}</span>
        </Button>
      </div>
      <ToggleGroup
        variant="chip"
        size="sm"
        spacing={1}
        class="max-sm:-mx-4 max-sm:w-auto max-sm:scrollbar-none max-sm:overflow-x-auto max-sm:px-4 sm:flex-wrap"
        value={[props.filter || "all"]}
        onValueChange={pick}
      >
        <ToggleGroupItem value="all">
          {t("APPLICATIONS.ALL")}
          <span class="text-muted-foreground">{props.count("")}</span>
        </ToggleGroupItem>
        <For each={filters()}>
          {(filter) => (
            <ToggleGroupItem value={filter}>
              {filter === "due"
                ? t("APPLICATIONS.OVERDUE")
                : t(STATUS_LABELS[filter])}
              <span class="text-muted-foreground">{props.count(filter)}</span>
            </ToggleGroupItem>
          )}
        </For>
      </ToggleGroup>
    </div>
  );
}
