import { For } from "solid-js";
import { toggleVariants } from "@/components/ui/toggle";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { ADMIN_SECTIONS } from "@/lib/config/constants";

/** The operator's pages as chips on phones, where the sidebar is hidden. */
export function AdminTabs() {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  return (
    <nav
      aria-label={t("ADMIN.NAV")}
      class="-mx-4 mb-4 flex scrollbar-none gap-1 overflow-x-auto px-4 py-0.5 md:hidden"
    >
      <For each={ADMIN_SECTIONS.flatMap((section) => section.items)}>
        {(item) => (
          <a
            href={href(item.path)}
            aria-current={route.isActive(item.path) ? "true" : undefined}
            class={toggleVariants({
              variant: "chip",
              size: "sm",
              class: "shrink-0",
            })}
          >
            {t(item.key)}
          </a>
        )}
      </For>
    </nav>
  );
}
