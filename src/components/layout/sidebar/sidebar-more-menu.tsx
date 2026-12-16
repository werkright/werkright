import { useLocation } from "@solidjs/router";
import { For, Show } from "solid-js";
import { useTheme } from "@/components/provider/app/theme-provider";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLocale, useT } from "@/i18n";
import { switchLocaleHref, useHref } from "@/i18n/routing";
import { LANGUAGES, SETTINGS_NAV, THEME_OPTIONS } from "@/lib/config/constants";

/** Jobright's "..." at the foot of the icon rail, account, language, theme and settings in one menu. */
export function SidebarMoreMenu() {
  const t = useT();
  const href = useHref();
  const locale = useLocale();
  const location = useLocation();
  const theme = useTheme();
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
        <TooltipContent side="right" variant="pill">
          {t("SIDEBAR.MORE")}
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent side="right" align="end" class="min-w-48">
        <Show
          when={collections.me()}
          fallback={
            <DropdownMenuItem
              render={(item) => <a {...item} href={href("/signin")} />}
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
                class="icon-[lucide--circle-user-round] size-4"
                aria-hidden="true"
              />
              <span class="truncate">
                {me().name ?? me().email ?? t("TOP.ACCOUNT")}
              </span>
            </DropdownMenuItem>
          )}
        </Show>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t("SETTINGS.LANGUAGE")}</DropdownMenuLabel>
          <For each={LANGUAGES}>
            {(language) => (
              <DropdownMenuItem
                render={(item) => (
                  <a
                    {...item}
                    hreflang={language.locale}
                    aria-current={
                      language.locale === locale() ? "true" : undefined
                    }
                    href={switchLocaleHref(
                      location.pathname,
                      location.search,
                      locale(),
                      language.locale,
                    )}
                  />
                )}
              >
                <span
                  class={[language.flag, "h-3.5 w-5 rounded-sm"]}
                  aria-hidden="true"
                />
                <span class="flex-1">{t(language.label)}</span>
                <Show when={language.locale === locale()}>
                  <span
                    class="icon-[lucide--check] size-4"
                    aria-hidden="true"
                  />
                </Show>
              </DropdownMenuItem>
            )}
          </For>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t("SETTINGS.THEME")}</DropdownMenuLabel>
          <For each={THEME_OPTIONS}>
            {(option) => (
              <DropdownMenuItem
                onClick={(event) => theme.choose(option.theme, event)}
              >
                <span class={[option.icon, "size-4"]} aria-hidden="true" />
                <span class="flex-1">{t(option.label)}</span>
                <Show when={option.theme === theme.theme()}>
                  <span
                    class="icon-[lucide--check] size-4"
                    aria-hidden="true"
                  />
                </Show>
              </DropdownMenuItem>
            )}
          </For>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={(item) => <a {...item} href={href(SETTINGS_NAV.path)} />}
        >
          <span class={[SETTINGS_NAV.icon, "size-4"]} aria-hidden="true" />
          {t(SETTINGS_NAV.key)}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
