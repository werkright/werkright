import type { ParentProps } from "solid-js";

/** Jobright's page body, the fluid center column and, beside it, the optional right column. */
export function AppPage(props: ParentProps) {
  return <div class="flex flex-1">{props.children}</div>;
}

export function AppMain(props: ParentProps) {
  return (
    <div class="flex min-w-0 flex-1 flex-col px-4 pt-4 pb-12">
      {props.children}
    </div>
  );
}

/** The 320px right column, from 1024px up. */
export function AppAside(props: ParentProps) {
  return (
    <aside class="hidden w-80 shrink-0 shadow-[inset_1px_0_0_var(--color-border)] lg:block">
      <div class="sticky top-16 flex flex-col gap-4 p-4">{props.children}</div>
    </aside>
  );
}
