import { For } from "solid-js";
import { useT } from "../../../i18n";
import { STATUSES, STATUS_LABELS } from "../../../lib/config/constants";
import type { ApplicationStatus } from "../../../openapi/model";
import { buttonVariants } from "../../ui/button";
import { Input } from "../../ui/input";

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-lg bg-card px-2.5 text-[13px] ring-1 ring-foreground/10 hover:bg-muted aria-pressed:bg-brand/15 aria-pressed:ring-brand/60";

/** Search, status chips with counts and CSV export above the tracker. */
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
          class="h-8! bg-card! pl-8!"
        />
      </div>
      <button
        type="button"
        class={chip}
        aria-pressed={props.filter === "all" ? "true" : "false"}
        onClick={() => props.onFilter("all")}
      >
        {t("APPLICATIONS.ALL")}
        <span class="text-muted-foreground">{props.total}</span>
      </button>
      <For each={STATUSES}>
        {(status) => (
          <button
            type="button"
            class={chip}
            aria-pressed={props.filter === status ? "true" : "false"}
            onClick={() => props.onFilter(status)}
          >
            {t(STATUS_LABELS[status])}
            <span class="text-muted-foreground">{props.count(status)}</span>
          </button>
        )}
      </For>
      <button
        type="button"
        class={[buttonVariants("ghost", "sm"), "ml-auto"]}
        onClick={() => props.onExport()}
      >
        <span class="icon-[lucide--download] size-4" aria-hidden="true" />
        {t("APPLICATIONS.EXPORT")}
      </button>
    </div>
  );
}
