import { For } from "solid-js";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useT } from "@/i18n";
import { HEALTH_BADGES } from "@/lib/config/constants";
import type { AdminSource } from "@/openapi";

/** Search by name and one chip per state in use, "all" first. */
export function SourcesToolbar(props: {
  sources: AdminSource[];
  query: string;
  onQuery: (value: string) => void;
  health: string;
  onHealth: (value: string) => void;
}) {
  const t = useT();
  const count = (health: string) =>
    props.sources.filter((source) => source.health === health).length;
  const states = () =>
    Object.entries(HEALTH_BADGES).filter(
      (entry) => count(entry[0]) > 0 || entry[0] === props.health,
    );
  return (
    <div class="flex flex-wrap items-center gap-2">
      <InputGroup variant="chip" class="w-full sm:w-61">
        <InputGroupInput
          type="search"
          value={props.query}
          onInput={(event) => props.onQuery(event.currentTarget.value)}
          placeholder={t("ADMIN.FIND_SOURCE")}
          aria-label={t("ADMIN.FIND_SOURCE")}
        />
        <InputGroupAddon>
          <span
            class="icon-[lucide--search] size-4 text-foreground"
            aria-hidden="true"
          />
        </InputGroupAddon>
      </InputGroup>
      <ToggleGroup
        variant="chip"
        size="sm"
        spacing={1}
        class="max-sm:-mx-4 max-sm:w-screen max-sm:scrollbar-none max-sm:overflow-x-auto max-sm:px-4 sm:flex-wrap"
        value={[props.health || "all"]}
        onValueChange={(value: string[]) =>
          props.onHealth(value[0] === "all" ? "" : (value[0] ?? ""))
        }
      >
        <ToggleGroupItem value="all">
          {t("ADMIN.ALL")}
          <span class="text-muted-foreground">{props.sources.length}</span>
        </ToggleGroupItem>
        <For each={states()} keyed={(entry) => entry[0]}>
          {(entry) => (
            <ToggleGroupItem value={entry()[0]}>
              {t(entry()[1].key)}
              <span class="text-muted-foreground">{count(entry()[0])}</span>
            </ToggleGroupItem>
          )}
        </For>
      </ToggleGroup>
    </div>
  );
}
