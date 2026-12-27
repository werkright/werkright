import { Show, type ParentProps } from "solid-js";
import { Card } from "@/components/ui/card";

/** A titled card of the dashboard. */
export function AdminSection(
  props: ParentProps<{ title: string; note?: string }>,
) {
  return (
    <Card variant="flat" class="gap-4 p-4 md:p-6">
      <div>
        <h2 class="text-base font-semibold">{props.title}</h2>
        <Show when={props.note}>
          <p class="mt-1 text-[13px] text-muted-foreground">{props.note}</p>
        </Show>
      </div>
      {props.children}
    </Card>
  );
}
