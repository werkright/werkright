import { Show } from "solid-js";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/** Jobright's empty collection card, an illustration, two lines and a black pill. */
export function EmptyState(props: {
  icon: string;
  title: string;
  text: string;
  action: { href: string; label: string };
  /** A quiet link under the button. */
  more?: { href: string; label: string };
}) {
  return (
    <Card
      variant="flat"
      class="m-auto w-full max-w-120 items-center gap-0 px-6 py-12 text-center"
    >
      <div class="mb-6 grid size-20 place-items-center rounded-3xl bg-brand/25">
        <span class={[props.icon, "size-10"]} aria-hidden="true" />
      </div>
      <p class="text-[15px]/5">{props.title}</p>
      <p class="text-[15px]/5">{props.text}</p>
      <a
        href={props.action.href}
        class={cn(buttonVariants({ size: "block" }), "mt-4")}
      >
        {props.action.label}
      </a>
      <Show when={props.more}>
        {(more) => (
          <a
            href={more().href}
            class="mt-4 text-[13px]/5 text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            {more().label}
          </a>
        )}
      </Show>
    </Card>
  );
}
