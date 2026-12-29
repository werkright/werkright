import { For, Show, createMemo, createSignal } from "solid-js";
import { Badge } from "@/components/ui/badge";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useLocale, useT } from "@/i18n";
import { getAdminUsers } from "@/lib/api/queries";
import { ADMIN_USER_COLUMNS, SIGNIN_PROVIDERS } from "@/lib/config/constants";
import { ago, formatDay } from "@/lib/utils/format";
import type { AdminUser } from "@/openapi";

/** The accounts, the newest first, with how much each uses the site. */
export function UsersTable() {
  const t = useT();
  const locale = useLocale();
  const users = createMemo(() => getAdminUsers());
  const [query, setQuery] = createSignal("");
  const name = (user: AdminUser) =>
    user.name ?? user.email ?? t("ADMIN.NO_NAME", { id: user.id });
  const rows = () => {
    const words = query().trim().toLowerCase();
    return (users() ?? []).filter((user) =>
      `${user.name ?? ""} ${user.email ?? ""} ${user.id}`
        .toLowerCase()
        .includes(words),
    );
  };
  return (
    <>
      <InputGroup variant="chip" class="w-full sm:w-61">
        <InputGroupInput
          type="search"
          value={query()}
          onInput={(event) => setQuery(event.currentTarget.value)}
          placeholder={t("ADMIN.FIND_USER")}
          aria-label={t("ADMIN.FIND_USER")}
        />
        <InputGroupAddon>
          <span
            class="icon-[lucide--search] size-4 text-foreground"
            aria-hidden="true"
          />
        </InputGroupAddon>
      </InputGroup>
      <div class="-mx-4 -mb-4 overflow-x-auto md:-mx-5 md:-mb-5">
        <table class="w-full text-sm whitespace-nowrap">
          <thead class="bg-muted text-left text-[13px] text-muted-foreground">
            <tr>
              <th class="py-2.5 pr-3 pl-4 font-normal md:pl-5">
                {t("ADMIN.USER")}
              </th>
              <th class="px-3 py-2.5 font-normal">{t("ADMIN.PLAN")}</th>
              <th class="px-3 py-2.5 font-normal">{t("ADMIN.JOINED")}</th>
              <th class="px-3 py-2.5 font-normal">{t("ADMIN.SIGNED_IN")}</th>
              <th class="px-3 py-2.5 font-normal">{t("ADMIN.AGENT_USED")}</th>
              <For each={ADMIN_USER_COLUMNS}>
                {(column) => (
                  <th class="px-3 py-2.5 text-right font-normal last:pr-4 md:last:pr-5">
                    {t(column.key)}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For
              each={rows()}
              keyed={(user) => user.id}
              fallback={
                <tr>
                  <td
                    colspan={8}
                    class="px-5 py-10 text-center text-muted-foreground"
                  >
                    {t("ADMIN.NO_USER")}
                  </td>
                </tr>
              }
            >
              {(user) => (
                <tr class="border-t border-border tabular-nums hover:bg-accent/50">
                  <td class="py-2.5 pr-3 pl-4 md:pl-5">
                    <div class="flex items-center gap-3">
                      <span class="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-[13px] font-semibold">
                        {name(user()).charAt(0).toUpperCase()}
                      </span>
                      <div class="max-w-52 min-w-0">
                        <div class="flex items-center gap-1.5">
                          <span class="truncate font-medium">
                            {name(user())}
                          </span>
                          <For
                            each={SIGNIN_PROVIDERS.filter((provider) =>
                              user().providers.includes(provider.id),
                            )}
                          >
                            {(provider) => (
                              <span
                                class={[provider.icon, "size-3.5 shrink-0"]}
                                role="img"
                                aria-label={provider.id}
                              />
                            )}
                          </For>
                        </div>
                        <Show when={user().name && user().email}>
                          <div class="truncate text-[13px] text-muted-foreground">
                            {user().email}
                          </div>
                        </Show>
                      </div>
                    </div>
                  </td>
                  <td class="px-3 py-2.5">
                    <span class="flex gap-1">
                      <Badge variant={user().pro ? "mint" : "secondary"}>
                        {t(user().pro ? "ADMIN.PLAN_PRO" : "ADMIN.PLAN_FREE")}
                      </Badge>
                      <Show when={user().gift_until}>
                        {(until) => (
                          <Badge variant="outline">
                            {t("ADMIN.INVITED", {
                              date: formatDay(until(), locale()),
                            })}
                          </Badge>
                        )}
                      </Show>
                      <Show when={user().admin}>
                        <Badge variant="outline">{t("ADMIN.NAV")}</Badge>
                      </Show>
                    </span>
                  </td>
                  <td class="px-3 py-2.5">
                    {formatDay(user().created_at, locale())}
                  </td>
                  <td class="px-3 py-2.5">
                    <Show
                      when={user().signed_in_at}
                      fallback={
                        <span class="text-muted-foreground">
                          {t("ADMIN.SIGNED_OUT")}
                        </span>
                      }
                    >
                      {(at) => <>{ago(at(), locale())}</>}
                    </Show>
                  </td>
                  <td class="px-3 py-2.5">
                    <Show
                      when={user().agent_at}
                      fallback={
                        <span class="text-muted-foreground">
                          {t("ADMIN.NEVER")}
                        </span>
                      }
                    >
                      {(at) => (
                        <>
                          {ago(at(), locale())}
                          <Show when={user().agent_version}>
                            <span class="ml-1.5 text-[13px] text-muted-foreground">
                              {user().agent_version}
                            </span>
                          </Show>
                        </>
                      )}
                    </Show>
                  </td>
                  <For each={ADMIN_USER_COLUMNS}>
                    {(column) => (
                      <td class="px-3 py-2.5 text-right last:pr-4 md:last:pr-5">
                        {user()[column.id].toLocaleString(locale())}
                      </td>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </>
  );
}
