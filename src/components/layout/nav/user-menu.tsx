import { Show } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { SETTINGS_NAV } from "@/lib/config/constants";
import type { Me } from "@/openapi";

/** Avatar in the header once signed in, with the account and sign out. */
export function UserMenu(props: { me: Me }) {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const label = () => props.me.name ?? props.me.email ?? t("TOP.ACCOUNT");
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={(trigger) => (
            <DropdownMenuTrigger
              {...trigger}
              aria-label={t("TOP.ACCOUNT")}
              render={(menu) => (
                <Button {...menu} variant="ghost" size="avatar" class="ml-2" />
              )}
            >
              <Show
                when={props.me.avatar_url}
                fallback={
                  <span class="grid size-full place-items-center bg-brand text-sm font-bold text-brand-foreground">
                    {label().charAt(0).toUpperCase()}
                  </span>
                }
              >
                {(src) => (
                  <img src={src()} alt="" class="size-full object-cover" />
                )}
              </Show>
            </DropdownMenuTrigger>
          )}
        />
        <TooltipContent side="bottom">{label()}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" class="min-w-56">
        <div class="px-2 py-1.5">
          <div class="truncate text-sm font-medium">{label()}</div>
          <Show when={props.me.email}>
            {(email) => (
              <div class="truncate text-xs text-muted-foreground">
                {email()}
              </div>
            )}
          </Show>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={(item) => <a {...item} href={href(SETTINGS_NAV.path)} />}
        >
          <span class={[SETTINGS_NAV.icon, "size-4"]} aria-hidden="true" />
          {t(SETTINGS_NAV.key)}
        </DropdownMenuItem>
        <Show when={props.me.admin}>
          <DropdownMenuItem
            render={(item) => <a {...item} href={href("/admin")} />}
          >
            <span class="icon-[lucide--gauge] size-4" aria-hidden="true" />
            {t("ADMIN.TITLE")}
          </DropdownMenuItem>
        </Show>
        <DropdownMenuItem onClick={() => void collections.signOut()}>
          <span class="icon-[lucide--log-out] size-4" aria-hidden="true" />
          {t("TOP.SIGN_OUT")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
