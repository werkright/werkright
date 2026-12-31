import { For, Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import {
  FOOTER_COLUMNS,
  SIGNIN_NAV,
  SOCIAL_LINKS,
} from "@/lib/config/constants";
import { Logo } from "@/components/elements/brand/logo";
import { BadgeRow } from "@/components/layout/badge-row";
import { useCollections } from "@/components/provider/state/collections-provider";
import { LanguageToggle } from "@/components/toggle/language-toggle";
import { ThemeToggle } from "@/components/toggle/theme-toggle";

/** Jobright's footer: logo and icons on one row, its link columns under it, mint under the landing page. */
export function Footer() {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  const collections = useCollections();
  const landing = () => route.current() === "/";
  return (
    <footer
      class={[
        "pb-24 lg:pb-24",
        landing()
          ? "bg-card pt-14 lg:bg-hero lg:pt-20"
          : "mt-12 border-t pt-10",
      ]}
    >
      <div class="mx-auto w-full max-w-308 px-4">
        <div class="flex items-center justify-between gap-4">
          <Logo />
          <div class="flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
            <a
              href={env.VITE_GITHUB_URL}
              target="_blank"
              rel="noopener"
              aria-label={t("FOOTER.GITHUB")}
              class="ml-2 grid size-6 place-items-center rounded-sm bg-foreground text-background"
            >
              <span class="icon-[lucide--github] size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
        <div class="mt-6 grid gap-6 lg:grid-cols-5 lg:gap-0">
          <For each={FOOTER_COLUMNS}>
            {(column) => (
              <div>
                <h3 class="text-base/5 font-semibold lg:text-sm">
                  {t(column.title)}
                </h3>
                <ul class="mt-3 flex flex-col lg:gap-1">
                  <For
                    each={column.links.filter(
                      (link) => link !== SIGNIN_NAV || !collections.me(),
                    )}
                  >
                    {(link) => (
                      <li>
                        <a
                          href={href(link.path)}
                          class="block py-1.5 text-[13px]/4 hover:underline lg:py-0 lg:text-xs"
                        >
                          {t(link.key)}
                        </a>
                      </li>
                    )}
                  </For>
                </ul>
              </div>
            )}
          </For>
          <div>
            <h3 class="text-base/5 font-semibold lg:text-sm">
              {t("FOOTER.COMMUNITY")}
            </h3>
            <ul class="mt-3 flex flex-col lg:gap-1">
              <For
                each={[
                  {
                    name: t("FOOTER.GITHUB"),
                    icon: "icon-[lucide--github]",
                    url: env.VITE_GITHUB_URL,
                  },
                  ...SOCIAL_LINKS,
                ]}
              >
                {(link) => (
                  <li>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener"
                      class="flex items-center gap-2 py-1.5 text-[13px]/4 hover:underline lg:py-0 lg:text-xs"
                    >
                      <span
                        class={[link.icon, "size-3.5"]}
                        aria-hidden="true"
                      />
                      {link.name}
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </div>
        </div>
      </div>
      <Show when={landing()}>
        <BadgeRow />
      </Show>
    </footer>
  );
}
