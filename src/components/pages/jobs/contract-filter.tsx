import { For, Show } from "solid-js";
import { useT } from "@/i18n";
import { CONTRACT_FILTERS, CONTRACT_LABELS } from "@/lib/config/constants";
import type { ContractKind } from "@/openapi";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Caret } from "@/components/elements/feedback/caret";

/** Jobright's job type chip, its items are links so the filter lives in the URL like the country chip. */
export function ContractFilter(props: {
  contract: ContractKind | "";
  link: (contract: ContractKind | "") => string;
}) {
  const t = useT();
  const label = (k: ContractKind | "") =>
    k ? t(CONTRACT_LABELS[k]) : t("FILTER.ANY_CONTRACT");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("FILTER.CONTRACT")}
        render={(trigger) => (
          <Button
            {...trigger}
            variant={props.contract ? "chip-active" : "chip"}
            size="chip"
          />
        )}
      >
        <span
          class="icon-[lucide--file-signature] size-3.5"
          aria-hidden="true"
        />
        {label(props.contract)}
        <Caret />
      </DropdownMenuTrigger>
      <DropdownMenuContent class="w-56">
        <For each={["" as const, ...CONTRACT_FILTERS]}>
          {(k) => (
            <DropdownMenuItem
              render={(item) => <a {...item} href={props.link(k)} />}
            >
              <span class="flex-1">{label(k)}</span>
              <Show when={k === props.contract}>
                <span class="icon-[lucide--check] size-4" aria-hidden="true" />
              </Show>
            </DropdownMenuItem>
          )}
        </For>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
