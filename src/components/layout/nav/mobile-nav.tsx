import { For, Show } from "solid-js";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { ALL_NAV } from "@/lib/config/constants";

/** Bottom tab bar on phones in the app, the landing page uses the header menu like Jobright. */
export function MobileNav() {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  return (
    <Show when={route.current() !== "/"}>
      <nav class="fixed inset-x-0 bottom-0 z-20 flex border-t bg-card px-1 py-1.5 sm:hidden">
        <For each={ALL_NAV}>
          {(item) => (
            <a
              href={href(item.path)}
              aria-current={route.isActive(item.path) ? "page" : undefined}
              class="flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg py-1 text-[10px] text-muted-foreground aria-[current=page]:text-foreground"
            >
              <span class={[item.icon, "size-5"]} aria-hidden="true" />
              <span class="max-w-full truncate">
                {t(item.short ?? item.key)}
              </span>
            </a>
          )}
        </For>
      </nav>
    </Show>
  );
}
