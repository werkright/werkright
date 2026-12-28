import { Show } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { LanguageToggle } from "@/components/toggle/language-toggle";
import { ThemeToggle } from "@/components/toggle/theme-toggle";
import { useAdminArea } from "@/hooks/ui/use-admin-area";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useSigninHref } from "@/hooks/ui/use-signin-href";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { SETTINGS_NAV } from "@/lib/config/constants";
import { SidebarLink } from "./sidebar-link";
import { SidebarMoreMenu } from "./sidebar-more-menu";

/** Jobright's footer row, the account entry on the left, language, theme and settings on the right, a single "..." menu in the rail. */
export function SidebarFooter() {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  const signinHref = useSigninHref();
  const collections = useCollections();
  const admin = useAdminArea();
  return (
    <>
      <div class="flex shrink-0 justify-center px-4 py-3 shadow-[inset_0_1px_0_var(--color-border)] wide:group-data-[collapsed=false]/sidebar:hidden">
        <SidebarMoreMenu />
      </div>
      <div class="hidden h-16 shrink-0 items-center px-4 shadow-[inset_0_1px_0_var(--color-border)] wide:group-data-[collapsed=false]/sidebar:flex">
        <div class="min-w-0 flex-1">
          <Show
            when={collections.me()}
            fallback={
              <SidebarLink
                href={signinHref()}
                icon="icon-[lucide--log-in]"
                label={t("TOP.SIGN_IN")}
                rail={false}
              />
            }
          >
            {(me) => (
              <SidebarLink
                href={href("/settings", undefined, { tab: "account" })}
                icon="icon-[lucide--circle-user-round]"
                label={me().name ?? me().email ?? t("TOP.ACCOUNT")}
                rail={false}
              />
            )}
          </Show>
        </div>
        {/* An account needs the room for its name, both stay in the settings. */}
        <Show when={!collections.me()}>
          <LanguageToggle />
          <ThemeToggle />
        </Show>
        <Show when={collections.me()?.admin && !admin()}>
          <SidebarLink
            href={href("/admin")}
            icon="icon-[lucide--gauge]"
            label={t("ADMIN.NAV")}
            rail={false}
            compact
          />
        </Show>
        <SidebarLink
          href={href(SETTINGS_NAV.path)}
          icon={SETTINGS_NAV.icon}
          label={t(SETTINGS_NAV.key)}
          rail={false}
          compact
          current={route.isActive(SETTINGS_NAV.path)}
        />
      </div>
    </>
  );
}
