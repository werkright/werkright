import { Show, type ParentProps } from "solid-js";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

/** A titled card of the dashboard, with a link to the page that shows all of it. */
export function AdminSection(
  props: ParentProps<{
    title: string;
    note?: string;
    more?: { href: string; label: string };
    class?: string;
  }>,
) {
  return (
    <Card variant="flat" class={cn("gap-4 p-4 md:p-5", props.class)}>
      <div>
        <div class="flex items-baseline justify-between gap-4">
          <h2 class="text-[15px]/5 font-semibold">{props.title}</h2>
          <Show when={props.more}>
            {(more) => (
              <a
                href={more().href}
                class="shrink-0 text-[13px] text-muted-foreground hover:text-foreground hover:underline"
              >
                {more().label}
              </a>
            )}
          </Show>
        </div>
        <Show when={props.note}>
          <p class="mt-1 text-[13px] text-muted-foreground">{props.note}</p>
        </Show>
      </div>
      {props.children}
    </Card>
  );
}
