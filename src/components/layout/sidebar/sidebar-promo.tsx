import { Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useCollections } from "@/components/provider/state/collections-provider";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";

/** The mint card where Jobright advertises referrals, sign in to sync, or the source code once signed in. */
export function SidebarPromo() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  return (
    <Show
      when={collections.me()}
      fallback={
        <a
          href={href("/signin")}
          class="mx-4 mb-4 hidden flex-col gap-0.5 rounded-xl bg-brand/10 p-2 text-[13px] hover:bg-brand/15 wide:group-data-[collapsed=false]/sidebar:flex"
        >
          <span class="flex items-center gap-1">
            <span class="icon-[lucide--refresh-cw] size-4" aria-hidden="true" />
            <span class="flex-1">{t("SIDEBAR.SYNC_TITLE")}</span>
            <span
              class="icon-[lucide--chevron-right] size-4"
              aria-hidden="true"
            />
          </span>
          <span>{t("SIDEBAR.SYNC_TEXT")}</span>
        </a>
      }
    >
      <a
        href={env.VITE_GITHUB_URL}
        target="_blank"
        rel="noopener"
        class="mx-4 mb-4 hidden flex-col gap-0.5 rounded-xl bg-brand/10 p-2 text-[13px] hover:bg-brand/15 wide:group-data-[collapsed=false]/sidebar:flex"
      >
        <span class="flex items-center gap-1">
          <span class="icon-[lucide--github] size-4" aria-hidden="true" />
          <span class="flex-1">{t("FOOTER.OPEN_SOURCE")}</span>
          <span
            class="icon-[lucide--chevron-right] size-4"
            aria-hidden="true"
          />
        </span>
        <span>{t("SIDEBAR.OPEN_TEXT", { app: env.VITE_APP_NAME })}</span>
      </a>
    </Show>
  );
}
