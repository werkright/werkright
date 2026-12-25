import { For, Show } from "solid-js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CodeBlock } from "@/components/elements/code/code-block";

/** The same step for different tools, one command shown at a time. */
export function WayTabs(props: {
  ways: { name: string; code: string; note?: string }[];
}) {
  return (
    <Tabs defaultValue={props.ways[0].name} class="gap-2">
      <TabsList class="max-w-full scrollbar-none justify-start overflow-x-auto">
        <For each={props.ways}>
          {(way) => (
            <TabsTrigger value={way.name} class="flex-none px-3 text-[13px]">
              {way.name}
            </TabsTrigger>
          )}
        </For>
      </TabsList>
      <For each={props.ways}>
        {(way) => (
          <TabsContent value={way.name} class="flex flex-col gap-2">
            <Show when={way.note}>
              <p class="text-[13px]/5 text-muted-foreground">{way.note}</p>
            </Show>
            <CodeBlock code={way.code} />
          </TabsContent>
        )}
      </For>
    </Tabs>
  );
}
