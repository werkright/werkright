import { Card } from "@/components/ui/card";
import type { ParentProps } from "solid-js";

export function SettingsSection(
  props: ParentProps<{ title: string; text: string }>,
) {
  return (
    <Card
      as="section"
      class="flex flex-col gap-4 p-6 sm:flex-row sm:items-center"
    >
      <div class="flex-1">
        <h2 class="text-[13px] font-semibold">{props.title}</h2>
        <p class="text-sm text-muted-foreground">{props.text}</p>
      </div>
      <div class="flex flex-wrap gap-2">{props.children}</div>
    </Card>
  );
}
