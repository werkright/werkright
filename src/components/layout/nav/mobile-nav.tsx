import { For } from "solid-js";
import { useCurrentRoute } from "../../../hooks/ui/use-current-route";
import { useT } from "../../../i18n";
import { useHref } from "../../../i18n/routing";
import { ALL_NAV } from "../../../lib/config/constants";

/** Bottom tab bar on phones, where the header has no room for the pill nav. */
export function MobileNav() {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  return (
    <nav class="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t bg-card px-2 py-1.5 sm:hidden">
      <For each={ALL_NAV}>
        {(item) => (
          <a
            href={href(item.path)}
            aria-current={route.isActive(item.path) ? "page" : undefined}
            class="flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px] text-muted-foreground aria-[current=page]:text-foreground"
          >
            <span class={[item.icon, "size-5"]} aria-hidden="true" />
            {t(item.key)}
          </a>
        )}
      </For>
    </nav>
  );
}
