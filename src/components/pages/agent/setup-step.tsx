import type { ParentProps } from "solid-js";

/** A numbered setup step, its text and what to run. */
export function SetupStep(
  props: ParentProps<{ n: number; title: string; text: string }>,
) {
  return (
    <li class="flex gap-3">
      <span class="grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">
        {props.n}
      </span>
      <div class="flex min-w-0 flex-1 flex-col gap-2">
        <h3 class="text-sm/6 font-semibold">{props.title}</h3>
        <p class="max-w-180 text-sm/5">{props.text}</p>
        {props.children}
      </div>
    </li>
  );
}
