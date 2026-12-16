import { Show, children, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";

/**
 * Jobright's page body: the fluid center column and, when the page has one, the 320px right
 * column from 1024px up. The grid declares both tracks, so the center column has its final width
 * before the right column's HTML arrives.
 */
export function AppPage(props: ParentProps<{ aside?: JSX.Element }>) {
  const aside = children(() => props.aside);
  return (
    <div
      class={[
        "flex flex-1",
        aside() && "lg:grid lg:grid-cols-[minmax(0,1fr)_20rem]",
      ]}
    >
      <div class="flex min-w-0 flex-1 flex-col px-4 pt-4 pb-12">
        {props.children}
      </div>
      <Show when={aside()}>
        {(content) => (
          <aside class="hidden shrink-0 shadow-[inset_1px_0_0_var(--color-border)] lg:block">
            <div class="sticky top-16 flex flex-col gap-4 p-4">{content()}</div>
          </aside>
        )}
      </Show>
    </div>
  );
}
