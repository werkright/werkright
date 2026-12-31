import { Link, Meta, Title } from "@solidjs/meta";
import { useLocation } from "@solidjs/router";
import { For, Show, type ParentProps } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useOrigin } from "@/hooks/jobs/use-back-to-list";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useTopPlaces } from "@/hooks/ui/use-top-places";
import { LOCALES, useLocale, useT } from "@/i18n";
import { switchLocaleHref } from "@/i18n/routing";
import {
  HERO_ROUTES,
  LANDING_ROUTES,
  PAGE_DESCRIPTIONS,
} from "@/lib/config/constants";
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
  useOrigin();
  useTopPlaces();
  const landing = () => {
    const current = route.current();
    return current !== undefined && LANDING_ROUTES.includes(current);
  };

  const hero = () => {
    const current = route.current();
    return current !== undefined && HERO_ROUTES.includes(current);
  };

  const description = () => {
    const current = route.current();
    return t((current && PAGE_DESCRIPTIONS[current]) ?? "META.DESCRIPTION", {
      app: env.VITE_APP_NAME,
    });
  };

  return (
    <TooltipProvider>
      <a
        href="#main"
        rel="external"
        class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {t("NAV.SKIP")}
      </a>
      <RouteProgress />
      <Title>{`${t("META.HOME_TITLE")} · ${env.VITE_APP_NAME}`}</Title>
      <Meta name="description" content={description()} />
      <Meta property="og:site_name" content={env.VITE_APP_NAME} />
      <Meta property="og:type" content="website" />
      <Meta property="og:title" content={t("META.HOME_TITLE")} />
      <Meta property="og:description" content={description()} />
      <Meta property="og:image" content={`${origin}/og.png`} />
      <Meta property="og:url" content={`${origin}${location.pathname}`} />
      <Meta
        property="og:locale"
        content={locale() === "de" ? "de_DE" : "en_GB"}
      />
      <Meta name="twitter:card" content="summary_large_image" />
      {/* Without its filters, the page they narrow is the one to index. A job page names its own canonical. */}
      <Show when={route.current()}>
        {(current) => (
          <>
            <Show when={!current().includes(":")}>
              <Link
                rel="canonical"
                href={`${env.VITE_SITE_URL}${location.pathname}`}
              />
            </Show>
            <For each={LOCALES}>
              {(alternate) => (
                <Link
                  key={alternate}
                  rel="alternate"
                  hreflang={alternate}
                  href={`${origin}${switchLocaleHref(location.pathname, "", locale(), alternate)}`}
                />
              )}
            </For>
            {/* Head tags with the same address replace each other without a key. */}
            <Link
              key="x-default"
              rel="alternate"
              hreflang="x-default"
              href={
                current() === "/"
                  ? origin
                  : `${origin}${switchLocaleHref(location.pathname, "", locale(), "en")}`
              }
            />
          </>
        )}
      </Show>
      <Show when={landing()} fallback={<AppShell>{props.children}</AppShell>}>
        <div class="flex min-h-screen flex-col">
          <Navbar />
          <main
            id="main"
            tabindex="-1"
            class={[
              "scroll-mt-16 outline-none",
              hero()
                ? "flex-1 bg-card"
                : "mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-24 md:pb-12 lg:px-8",
            ]}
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
