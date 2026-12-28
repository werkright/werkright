import type { ParentProps } from "solid-js";
import { Card } from "@/components/ui/card";

/** One number of the dashboard with its name above and what explains it below. */
export function StatTile(
  props: ParentProps<{ icon: string; label: string; value: string }>,
) {
  return (
    <Card variant="flat" class="gap-0 p-4 md:p-5">
      <div class="flex items-center gap-2 text-[13px] text-muted-foreground">
        <span class={[props.icon, "size-4 shrink-0"]} aria-hidden="true" />
        <span class="min-w-0 truncate">{props.label}</span>
      </div>
      <div class="mt-2 text-2xl/8 font-bold tracking-tight tabular-nums md:text-[28px]/9">
        {props.value}
      </div>
      <div class="mt-1 text-[13px]/5 text-muted-foreground">
        {props.children}
      </div>
    </Card>
  );
}
