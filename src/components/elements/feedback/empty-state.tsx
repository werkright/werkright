import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/** Jobright's empty collection card, an illustration, two lines and a black pill. */
export function EmptyState(props: {
  icon: string;
  title?: string | undefined;
  text: string;
  action: { href: string; label: string; rel?: string };
  /** A quiet link under the button. */
  more?: { href: string; label: string };
  /** A second way to start, under the button. */
  children?: JSX.Element;
}) {
  return (
    <Card
      variant="flat"
      class="m-auto w-full max-w-120 items-center gap-0 px-6 py-12 text-center"
    >
      <div class="mb-6 grid size-20 place-items-center rounded-3xl bg-brand/25">
        <span class={[props.icon, "size-10"]} aria-hidden="true" />
      </div>
      <Show when={props.title}>
        <p class="text-[15px]/5 font-semibold">{props.title}</p>
      </Show>
      <p class="mt-1 text-[15px]/5 text-muted-foreground">{props.text}</p>
      <a
        href={props.action.href}
        rel={props.action.rel}
        class={cn(buttonVariants({ size: "block" }), "mt-4")}
      >
        {props.action.label}
      </a>
      {props.children}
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
