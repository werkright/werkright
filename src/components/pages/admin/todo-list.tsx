import { For, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { ADMIN_TODO } from "@/lib/config/constants";
import { adminTodo } from "@/lib/utils/admin";
import type { AdminStats } from "@/openapi";

/** What needs a look, each row leads to its page. A row without anything to do has a green check. */
export function TodoList(props: { stats: AdminStats }) {
  const t = useT();
  const href = useHref();
  const locale = useLocale();
  const todo = () => adminTodo(props.stats);
  return (
    <ul class="-mx-2 flex flex-col gap-1">
      <For each={ADMIN_TODO}>
        {(row) => (
          <li>
            <a
              href={href(row.path)}
              class="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-accent"
            >
              <span
                class={[
                  "grid size-8 shrink-0 place-items-center rounded-lg",
                  todo()[row.id] > 0
                    ? "bg-destructive/10 text-destructive"
                    : "bg-success/15 text-leaf",
                ]}
              >
                <span
                  class={[
                    todo()[row.id] > 0 ? row.icon : "icon-[lucide--check]",
                    "size-4",
                  ]}
                  aria-hidden="true"
                />
              </span>
              <span class="min-w-0 flex-1">{t(row.key)}</span>
              <Show
                when={todo()[row.id] > 0}
                fallback={
                  <span class="text-[13px] text-muted-foreground">
                    {t("ADMIN.NONE")}
                  </span>
                }
              >
                <span class="font-semibold tabular-nums">
                  {todo()[row.id].toLocaleString(locale())}
                </span>
              </Show>
              <span
                class="icon-[lucide--chevron-right] size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}
