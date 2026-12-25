import type { ParentProps } from "solid-js";
import { Card } from "@/components/ui/card";

/** One titled card of the agent page. */
export function AgentSection(props: ParentProps<{ title: string }>) {
  return (
    <Card variant="flat" class="gap-4 p-6">
      <h2 class="text-base/5 font-extrabold">{props.title}</h2>
      {props.children}
    </Card>
  );
}
