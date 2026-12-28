import { For, Show } from "solid-js";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useT, type MessageKey } from "@/i18n";
import { useNavHref } from "@/hooks/jobs/use-nav-href";
import type { StaticPathname } from "@/i18n/routing";
import type { NavItem } from "@/lib/types";
import { useCollections } from "@/components/provider/state/collections-provider";
import { SidebarLink } from "./sidebar-link";

/** A labeled group of rows, the label hides in the rail. */
export function SidebarSection(props: {
  label?: MessageKey;
  items: NavItem[];
  rail: boolean;
  /** Numbers for entries that are no collection of the user. */
  counts?: Partial<Record<StaticPathname, number>>;
}) {
  const t = useT();
  const href = useNavHref();
  const route = useCurrentRoute();
  const collections = useCollections();
  return (
    <div class="flex flex-col gap-1">
      <Show when={props.label}>
        {(label) => (
          <div class="hidden h-8 items-center px-2 text-[11px] font-medium text-muted-foreground wide:group-data-[collapsed=false]/sidebar:flex">
            {t(label())}
          </div>
        )}
      </Show>
      <For each={props.items}>
        {(item) => (
          <SidebarLink
            href={href(item.path)}
            icon={item.icon}
            label={t(item.key)}
            rail={props.rail}
            current={route.isActive(item.path)}
            count={props.counts?.[item.path] ?? collections.count(item.path)}
          />
        )}
      </For>
    </div>
  );
}
