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
import type { ApplicationStatus } from "@/openapi";

/** Jobright's applied toolbar, search and Export, plus add by hand and chips for the stages in use. */
export function ApplicationsToolbar(props: {
  query: string;
  onQuery: (value: string) => void;
  filter: ApplicationStatus | "all";
  onFilter: (value: ApplicationStatus | "all") => void;
  total: number;
  count: (status: ApplicationStatus) => number;
  onExport: () => void;
  /** Signed in users add applications by hand. */
  canAdd: boolean;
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
        <Show when={props.canAdd}>
          <AddApplication />
        </Show>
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
        <For
          each={STATUSES.filter(
            (s) => props.count(s) > 0 || s === props.filter,
          )}
        >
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
