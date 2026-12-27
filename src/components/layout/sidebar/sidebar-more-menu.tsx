import { For, Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSigninHref } from "@/hooks/ui/use-signin-href";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { LEGAL_NAV, SETTINGS_NAV } from "@/lib/config/constants";
import { PreferenceItems } from "../preference-items";

/** Jobright's "..." at the foot of the icon rail, account, language, theme and settings in one menu. */
export function SidebarMoreMenu() {
  const t = useT();
  const href = useHref();
  const signinHref = useSigninHref();
  const collections = useCollections();
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          aria-label={t("SIDEBAR.MORE")}
          render={(trigger) => (
            <DropdownMenuTrigger
              {...trigger}
              render={(menu) => (
                <Button {...menu} variant="ghost" size="icon-sm" />
              )}
            >
              <span class="icon-[lucide--ellipsis] size-4" aria-hidden="true" />
            </DropdownMenuTrigger>
          )}
        />
        <TooltipContent side="right">{t("SIDEBAR.MORE")}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent side="right" align="end" class="min-w-52">
        <Show
          when={collections.me()}
          fallback={
            <DropdownMenuItem
              render={(item) => <a {...item} href={signinHref()} />}
            >
              <span class="icon-[lucide--log-in] size-4" aria-hidden="true" />
              {t("TOP.SIGN_IN")}
            </DropdownMenuItem>
          }
        >
          {(me) => (
            <DropdownMenuItem
              render={(item) => (
                <a
                  {...item}
                  href={href("/settings", undefined, { tab: "account" })}
                />
              )}
            >
              <span
                class="icon-[lucide--circle-user-round] size-4 shrink-0"
                aria-hidden="true"
              />
              <span class="truncate">
                {me().name ?? me().email ?? t("TOP.ACCOUNT")}
              </span>
            </DropdownMenuItem>
          )}
        </Show>
        <Show when={collections.me()?.admin}>
          <DropdownMenuItem
            render={(item) => <a {...item} href={href("/admin")} />}
          >
            <span class="icon-[lucide--gauge] size-4" aria-hidden="true" />
            {t("ADMIN.TITLE")}
          </DropdownMenuItem>
        </Show>
        <DropdownMenuSeparator />
        <PreferenceItems />
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={(item) => <a {...item} href={href(SETTINGS_NAV.path)} />}
        >
          <span class={[SETTINGS_NAV.icon, "size-4"]} aria-hidden="true" />
          {t(SETTINGS_NAV.key)}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <For each={LEGAL_NAV}>
          {(legal) => (
            <DropdownMenuItem
              render={(item) => <a {...item} href={href(legal.path)} />}
            >
              <span
                class={[legal.icon, "size-4 shrink-0"]}
                aria-hidden="true"
              />
              {t(legal.key)}
            </DropdownMenuItem>
          )}
        </For>
        <DropdownMenuItem
          render={(item) => (
            <a
              {...item}
              href={env.VITE_GITHUB_URL}
              target="_blank"
              rel="noopener"
            />
          )}
        >
          <span class="icon-[lucide--github] size-4" aria-hidden="true" />
          {t("FOOTER.OPEN_SOURCE")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
