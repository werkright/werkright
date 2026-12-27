import type { ParentProps } from "solid-js";
import { Card } from "@/components/ui/card";

/** One number of the dashboard with its name above and what explains it below. */
export function StatTile(props: ParentProps<{ label: string; value: string }>) {
  return (
    <Card variant="flat" class="gap-1 p-4">
      <div class="text-[13px] text-muted-foreground">{props.label}</div>
      <div class="text-2xl font-bold tracking-tight">{props.value}</div>
      <div class="text-[13px] text-muted-foreground">{props.children}</div>
    </Card>
  );
}
