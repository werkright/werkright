import { Show } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { LanguageToggle } from "@/components/toggle/language-toggle";
import { ThemeToggle } from "@/components/toggle/theme-toggle";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { SETTINGS_NAV } from "@/lib/config/constants";
import { SidebarLink } from "./sidebar-link";

/** Jobright's footer row, the account entry on the left, language, theme and settings on the right. */
export function SidebarFooter(props: { rail: boolean }) {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  const collections = useCollections();
  return (
    <div class="flex shrink-0 flex-col-reverse items-center gap-1 px-4 py-3 shadow-[inset_0_1px_0_var(--color-input)] wide:group-data-[collapsed=false]/sidebar:h-16 wide:group-data-[collapsed=false]/sidebar:flex-row wide:group-data-[collapsed=false]/sidebar:py-0">
      <div class="w-8 min-w-0 wide:group-data-[collapsed=false]/sidebar:w-auto wide:group-data-[collapsed=false]/sidebar:flex-1">
        <Show
          when={collections.me()}
          fallback={
            <SidebarLink
              href={href("/signin")}
              icon="icon-[lucide--log-in]"
              label={t("TOP.SIGN_IN")}
              rail={props.rail}
            />
          }
        >
          {(me) => (
            <SidebarLink
              href={href("/settings", undefined, { tab: "account" })}
              icon="icon-[lucide--circle-user-round]"
              label={me().name ?? me().email ?? t("TOP.ACCOUNT")}
              rail={props.rail}
            />
          )}
        </Show>
      </div>
      <LanguageToggle />
      <ThemeToggle />
      <SidebarLink
        href={href(SETTINGS_NAV.path)}
        icon={SETTINGS_NAV.icon}
        label={t(SETTINGS_NAV.key)}
        rail={props.rail}
        compact
        current={route.isActive(SETTINGS_NAV.path)}
      />
    </div>
  );
}
