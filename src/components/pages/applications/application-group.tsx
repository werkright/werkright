import { For, Show, createMemo, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ApplicationLine } from "@/components/pages/applications/application-line";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useT } from "@/i18n";
import { GROUP_LABELS, type ApplicationGroupId } from "@/lib/config/constants";
import type { ApplicationDetail } from "@/openapi";

/** What one group shows before the rest is asked for. */
const FIRST = 15;

/** Applications that stand at the same point, under one heading that folds them away. */
export function ApplicationGroup(props: {
  group: ApplicationGroupId;
  applications: ApplicationDetail[];
  /** Unfolded and complete, for a search or a chosen group. */
  open: boolean;
  selected: string;
  onOpen: (id: number) => void;
  /** What can be done with all of them at once. */
  action?: JSX.Element;
}) {
  const t = useT();
  // What waits for the employer for weeks and what is over would bury the rest.
  const folds = () => props.group === "quiet" || props.group === "closed";
  // Opening an application changes the address, only a real change may undo what the user folded.
  const forced = createMemo(() => props.open);
  const [open, setOpen] = createSignal(() => forced() || !folds());
  const [all, setAll] = createSignal(() => forced());
  const shown = () =>
    all() ? props.applications : props.applications.slice(0, FIRST);
  const rest = () => props.applications.length - shown().length;
  return (
    <Collapsible
      open={open()}
      onOpenChange={setOpen}
      render={(attrs) => <section {...attrs} />}
    >
      <div class="flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 class="min-w-0">
          <CollapsibleTrigger class="group flex cursor-pointer items-center gap-2 rounded-sm py-1 text-sm font-semibold">
            <span
              class="icon-[lucide--chevron-right] size-4 text-muted-foreground transition-transform group-data-panel-open:rotate-90"
              aria-hidden="true"
            />
            {t(GROUP_LABELS[props.group])}
            <span class="font-normal text-muted-foreground">
              {props.applications.length}
            </span>
          </CollapsibleTrigger>
        </h2>
        <Show when={open()}>{props.action}</Show>
      </div>
      <CollapsibleContent>
        <Show when={open()}>
          <ul class="mt-1 divide-y overflow-hidden rounded-xl border bg-card">
            <For each={shown()}>
              {(application) => (
                <ApplicationLine
                  application={application}
                  selected={String(application.id) === props.selected}
                  onOpen={() => props.onOpen(application.id)}
                />
              )}
            </For>
          </ul>
          <Show when={rest() > 0}>
            <Button
              variant="ghost"
              size="sm"
              class="mt-1 text-[13px]"
              onClick={() => setAll(true)}
            >
              {t("APPLICATIONS.SHOW_MORE", { n: rest() })}
            </Button>
          </Show>
        </Show>
      </CollapsibleContent>
    </Collapsible>
  );
}
