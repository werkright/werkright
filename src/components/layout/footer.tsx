import { For } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { ALL_NAV, LEGAL_NAV } from "@/lib/config/constants";

export function Footer() {
  const t = useT();
  const href = useHref();
  return (
    <footer class="border-t pb-20 sm:pb-0">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-sm text-muted-foreground lg:px-8">
        <span class="font-display font-bold text-foreground">
          {env.VITE_APP_NAME}
        </span>
        <For each={ALL_NAV}>
          {(item) => (
            <a href={href(item.path)} class="hover:text-foreground">
              {t(item.key)}
            </a>
          )}
        </For>
        <For each={LEGAL_NAV}>
          {(item) => (
            <a href={href(item.path)} class="hover:text-foreground">
              {t(item.key)}
            </a>
          )}
        </For>
        <a
          href={env.VITE_GITHUB_URL}
          target="_blank"
          rel="noopener"
          class="ml-auto flex items-center gap-1.5 hover:text-foreground"
        >
          <span class="icon-[lucide--github] size-4" aria-hidden="true" />
          {t("FOOTER.OPEN_SOURCE")}
        </a>
      </div>
    </footer>
  );
}
