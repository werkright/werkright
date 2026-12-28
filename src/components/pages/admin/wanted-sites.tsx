import { For } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { ago } from "@/lib/utils/format";
import type { AdminMissing } from "@/openapi";

/** Sites users wanted to apply on that have no form of ours. */
export function WantedSites(props: { sites: AdminMissing[] }) {
  const t = useT();
  const locale = useLocale();
  return (
    <ul class="flex flex-col gap-3">
      <For
        each={props.sites}
        fallback={<li class="text-muted-foreground">{t("ADMIN.NOTHING")}</li>}
      >
        {(site) => (
          <li class="flex justify-between gap-3">
            <span class="font-medium">{site.site}</span>
            <span class="text-muted-foreground">
              {t("ADMIN.ASKED", {
                n: site.asked,
                ago: ago(site.last_at, locale()),
              })}
            </span>
          </li>
        )}
      </For>
    </ul>
  );
}
