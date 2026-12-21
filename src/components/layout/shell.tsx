import { Link, Meta, Title } from "@solidjs/meta";
import { useLocation } from "@solidjs/router";
import { For, Show, type ParentProps } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { LOCALES, useLocale, useT } from "@/i18n";
import { switchLocaleHref } from "@/i18n/routing";
import { LANDING_ROUTES } from "@/lib/config/constants";
import { requestOrigin } from "@/lib/utils/origin";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RouteProgress } from "@/components/elements/feedback/route-progress";
import { AppShell } from "./app/app-shell";
import { Footer } from "./footer";
import { MobileNav } from "./nav/mobile-nav";
import { Navbar } from "./nav/navbar";

/** Head tags, then Jobright's landing layout for the landing and sign in pages and its app shell for the rest. */
export default function Shell(props: ParentProps) {
  const t = useT();
  const locale = useLocale();
  const location = useLocation();
  const route = useCurrentRoute();
  const origin = requestOrigin();
  const landing = () => {
    const current = route.current();
    return current !== undefined && LANDING_ROUTES.includes(current);
  };

  return (
    <TooltipProvider>
      <RouteProgress />
      <Title>{env.VITE_APP_NAME}</Title>
      <Meta name="description" content={t("META.DESCRIPTION")} />
      <Meta property="og:site_name" content={env.VITE_APP_NAME} />
      <Meta property="og:type" content="website" />
      <Meta property="og:title" content={env.VITE_APP_NAME} />
      <Meta property="og:description" content={t("META.DESCRIPTION")} />
      <Meta property="og:url" content={`${origin}${location.pathname}`} />
      <Meta
        property="og:locale"
        content={locale() === "de" ? "de_DE" : "en_GB"}
      />
      <Meta name="twitter:card" content="summary" />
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
      <Show when={landing()} fallback={<AppShell>{props.children}</AppShell>}>
        <div class="flex min-h-screen flex-col">
          <Navbar />
          <main
            class={
              route.current() === "/"
                ? "flex-1 bg-card"
                : "mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-24 sm:pb-12 lg:px-8"
            }
          >
            {props.children}
          </main>
          <Footer />
          <MobileNav />
        </div>
      </Show>
    </TooltipProvider>
  );
}
