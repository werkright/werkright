import { Link, Meta, Title } from "@solidjs/meta";
import { useLocation } from "@solidjs/router";
import { For, Show, type ParentProps } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { LOCALES, useLocale, useT } from "@/i18n";
import { switchLocaleHref } from "@/i18n/routing";
import { PAGE_TITLES } from "@/lib/config/constants";
import { requestOrigin } from "@/lib/utils/origin";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Footer } from "./footer";
import { MobileNav } from "./nav/mobile-nav";
import { Navbar } from "./nav/navbar";

/** Head tags, top nav, the page in Jobright's centered container (full width on the landing page), footer. */
export default function Shell(props: ParentProps) {
  const t = useT();
  const locale = useLocale();
  const location = useLocation();
  const route = useCurrentRoute();
  const origin = requestOrigin();
  const title = () => PAGE_TITLES[route.current() ?? "/"];

  return (
    <TooltipProvider>
      <div class="flex min-h-screen flex-col">
        <Title>{env.VITE_APP_NAME}</Title>
        <Meta name="description" content={t("META.DESCRIPTION")} />
        <For each={LOCALES}>
          {(alternate) => (
            <Link
              rel="alternate"
              hreflang={alternate}
              href={`${origin}${switchLocaleHref(location.pathname, location.search, locale(), alternate)}`}
            />
          )}
        </For>
        <Link rel="alternate" hreflang="x-default" href={origin} />
        <Navbar />
        <Show
          when={route.current() !== "/"}
          fallback={<main class="flex-1 bg-card">{props.children}</main>}
        >
          <main class="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-24 sm:pb-12 lg:px-8">
            <Show when={title()}>
              {(key) => (
                <h1 class="mb-5 font-display text-4xl leading-none font-bold tracking-tight uppercase">
                  {t(key())}
                </h1>
              )}
            </Show>
            {props.children}
          </main>
        </Show>
        <Footer />
        <MobileNav />
      </div>
    </TooltipProvider>
  );
}
