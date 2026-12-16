import { cookieStorage, makePersisted } from "@solid-primitives/storage";
import { For, createSignal } from "solid-js";
import { useMediaQuery } from "@werkright/solid-base-ui/unstable-use-media-query";
import { env } from "virtual:solid-env/client";
import { Logo } from "@/components/elements/brand/logo";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import {
  COOKIE_OPTIONS,
  LEGAL_NAV,
  SIDEBAR_COOKIE,
  SIDEBAR_SECTIONS,
  WIDE_SIDEBAR_QUERY,
} from "@/lib/config/constants";
import { SidebarFooter } from "./sidebar-footer";
import { SidebarLink } from "./sidebar-link";
import { SidebarPromo } from "./sidebar-promo";
import { SidebarSection } from "./sidebar-section";

/** Jobright's 240px sidebar, the 64px icon rail below 1280px or when collapsed. CSS picks the width so nothing jumps on load. */
export function Sidebar() {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  const wide = useMediaQuery(WIDE_SIDEBAR_QUERY, { defaultMatches: true });
  // A cookie, so the server renders the rail too and nothing jumps on load.
  const [collapsed, setCollapsed] = makePersisted(createSignal(false), {
    name: SIDEBAR_COOKIE,
    storage: cookieStorage,
    storageOptions: COOKIE_OPTIONS,
  });
  const rail = () => !wide() || collapsed();
  const toggleLabel = () =>
    collapsed() ? t("SIDEBAR.EXPAND") : t("SIDEBAR.COLLAPSE");
  return (
    <aside
      data-collapsed={collapsed() ? "true" : "false"}
      class="group/sidebar sticky top-0 z-30 hidden h-screen w-16 shrink-0 flex-col bg-card shadow-[inset_-1px_0_0_var(--color-input)] md:flex wide:w-60 wide:data-[collapsed=true]:w-16"
    >
      <div class="flex h-16 shrink-0 items-center justify-center px-4 shadow-[inset_0_-1px_0_var(--color-input)] wide:group-data-[collapsed=false]/sidebar:justify-between">
        <Logo nameClass="hidden wide:group-data-[collapsed=false]/sidebar:inline" />
        <Tooltip>
          <TooltipTrigger
            aria-label={toggleLabel()}
            render={(trigger) => (
              <Button
                {...trigger}
                variant="ghost"
                size="icon-sm"
                class="hidden wide:group-data-[collapsed=false]/sidebar:inline-flex"
                onClick={() => setCollapsed(true)}
              />
            )}
          >
            <span class="icon-[lucide--panel-left] size-4" aria-hidden="true" />
          </TooltipTrigger>
          <TooltipContent side="right" variant="pill">
            {toggleLabel()}
          </TooltipContent>
        </Tooltip>
      </div>
      <nav class="group/nav flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div class="flex flex-col gap-1 p-4 wide:group-data-[collapsed=false]/sidebar:gap-2">
          <For each={SIDEBAR_SECTIONS}>
            {(section) => (
              <SidebarSection
                label={section.label}
                items={section.items}
                rail={rail()}
              />
            )}
          </For>
        </div>
        <div class="mx-0 h-px shrink-0 bg-input" />
        <div class="flex flex-col gap-1 p-4">
          <For each={LEGAL_NAV}>
            {(item) => (
              <SidebarLink
                href={href(item.path)}
                icon={item.icon}
                label={t(item.key)}
                rail={rail()}
                current={route.isActive(item.path)}
              />
            )}
          </For>
          <SidebarLink
            href={env.VITE_GITHUB_URL}
            icon="icon-[lucide--github]"
            label={t("FOOTER.OPEN_SOURCE")}
            rail={rail()}
            external
          />
        </div>
      </nav>
      <SidebarPromo />
      <Tooltip>
        <TooltipTrigger
          aria-label={toggleLabel()}
          render={(trigger) => (
            <Button
              {...trigger}
              variant="ghost"
              size="icon-sm"
              class="mx-auto mb-1 hidden wide:group-data-[collapsed=true]/sidebar:inline-flex"
              onClick={() => setCollapsed(false)}
            />
          )}
        >
          <span
            class="icon-[lucide--panel-left-open] size-4"
            aria-hidden="true"
          />
        </TooltipTrigger>
        <TooltipContent side="right" variant="pill">
          {toggleLabel()}
        </TooltipContent>
      </Tooltip>
      <SidebarFooter />
    </aside>
  );
}
