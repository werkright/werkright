import { For } from "solid-js";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { AGENT_NAV, ALL_NAV, SIGNIN_NAV } from "@/lib/config/constants";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PreferenceItems } from "../preference-items";

/** Jobright's hamburger at the left of the phone header, every page link. */
export function MenuButton() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const items = () => [
    ...ALL_NAV,
    AGENT_NAV,
    ...(collections.me() ? [] : [SIGNIN_NAV]),
  ];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("TOP.MENU")}
        render={(trigger) => (
          <Button
            {...trigger}
            variant="ghost"
            size="icon-sm"
            class="-ml-1.5 lg:hidden"
          />
        )}
      >
        <span class="icon-[lucide--menu] size-5" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" class="min-w-56">
        <For each={items()}>
          {(item) => (
            <DropdownMenuItem
              render={(menuItem) => <a {...menuItem} href={href(item.path)} />}
            >
              <span class={[item.icon, "size-4"]} aria-hidden="true" />
              {t(item.key)}
            </DropdownMenuItem>
          )}
        </For>
        <DropdownMenuSeparator />
        <PreferenceItems />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
