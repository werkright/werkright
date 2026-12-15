import { Link, Meta, Title } from "@solidjs/meta";
import { useLocation } from "@solidjs/router";
import { For, Show, createSignal, onSettled, type ParentProps } from "solid-js";
import { env } from "virtual:solid-env/client";
import { LOCALES, useLocale, useT, type MessageKey } from "../i18n";
import {
  matchRoute,
  switchLocaleHref,
  useHref,
  type Pathname,
  type StaticPathname,
} from "../i18n/routing";
import { useCollections } from "../lib/collections";
import { requestOrigin } from "../lib/origin";
import { LanguageToggle } from "./toggle/language-toggle";
import { ThemeToggle } from "./toggle/theme-toggle";
import { buttonVariants } from "./ui/button";

type NavItem = {
  icon: string;
  key: MessageKey;
  path: StaticPathname;
  count?: () => number;
};

/** Big display title above app pages, none on the landing page and the job detail. */
const TITLES: Record<Pathname, MessageKey | null> = {
  "/": null,
  "/jobs": "NAV.JOBS",
  "/jobs/:id": null,
  "/saved": "NAV.SAVED",
  "/applications": "NAV.APPLICATIONS",
  "/salaries": "NAV.SALARIES",
  "/settings": "NAV.SETTINGS",
  "/signin": null,
};

export function Logo() {
  const href = useHref();
  return (
    <a
      href={href("/")}
      class="flex items-center gap-2"
      aria-label={env.VITE_APP_NAME}
    >
      <span class="grid size-9 place-items-center rounded-xl bg-brand font-display text-xl font-bold text-brand-foreground">
        w
      </span>
      <span class="font-display text-[26px] leading-none font-bold tracking-tight">
        {env.VITE_APP_NAME}
      </span>
    </a>
  );
}

/** Jobright's landing header on every page: logo, pill nav, sign in and join pills. */
export default function Shell(props: ParentProps) {
  const t = useT();
  const href = useHref();
  const locale = useLocale();
  const location = useLocation();
  const collections = useCollections();
  const origin = requestOrigin();
  const current = () => matchRoute(location.pathname, locale())?.path;
  const isActive = (path: StaticPathname) =>
    current() === path || (path === "/jobs" && current() === "/jobs/:id");
  const isHome = () => current() === "/";
  const title = () => TITLES[current() ?? "/"];
  // Jobright's header is part of the mint hero at the top and turns plain once scrolled.
  const [scrolled, setScrolled] = createSignal(false);
  const onScroll = () => setScrolled(window.scrollY > 40);
  onSettled(() => {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  });

  const explore: NavItem[] = [
    { icon: "icon-[lucide--briefcase]", key: "NAV.JOBS", path: "/jobs" },
    {
      icon: "icon-[lucide--circle-dollar-sign]",
      key: "NAV.SALARIES",
      path: "/salaries",
    },
  ];
  const collectionsNav: NavItem[] = [
    {
      icon: "icon-[lucide--heart]",
      key: "NAV.SAVED",
      path: "/saved",
      count: () => Object.keys(collections.store.saved).length,
    },
    {
      icon: "icon-[lucide--list-checks]",
      key: "NAV.APPLICATIONS",
      path: "/applications",
      count: () => Object.keys(collections.store.applications).length,
    },
  ];
  const mobile: NavItem[] = [
    ...explore,
    ...collectionsNav,
    { icon: "icon-[lucide--settings]", key: "NAV.SETTINGS", path: "/settings" },
  ];

  return (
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

      <header
        class={[
          "sticky top-0 z-20 backdrop-blur",
          isHome() && !scrolled() ? "bg-hero" : "bg-background/90 shadow-xs",
        ]}
      >
        <div class="mx-auto flex h-19 max-w-7xl items-center gap-4 px-4 lg:px-8">
          <Logo />
          <nav class="mx-auto hidden items-center gap-1 rounded-full bg-card p-1 shadow-xs ring-1 ring-foreground/5 lg:flex">
            <div class="flex rounded-full bg-foreground p-0.5">
              <For each={explore}>
                {(item) => (
                  <a
                    href={href(item.path)}
                    aria-current={isActive(item.path) ? "page" : undefined}
                    class="rounded-full px-5 py-1.5 text-[15px] font-semibold text-background aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:ring-2 aria-[current=page]:ring-foreground"
                  >
                    {t(item.key)}
                  </a>
                )}
              </For>
            </div>
            <For each={collectionsNav}>
              {(item) => (
                <a
                  href={href(item.path)}
                  aria-current={isActive(item.path) ? "page" : undefined}
                  class="flex items-center gap-1.5 rounded-full px-5 py-1.5 text-[13px] hover:bg-muted aria-[current=page]:font-semibold"
                >
                  {t(item.key)}
                  <Show when={item.count?.()}>
                    {(n) => (
                      <span class="rounded-full bg-brand/20 px-1.5 text-[11px] font-semibold">
                        {n()}
                      </span>
                    )}
                  </Show>
                </a>
              )}
            </For>
          </nav>
          <div class="ml-auto flex items-center gap-1 lg:ml-0">
            <LanguageToggle />
            <ThemeToggle />
            <a
              href={href("/settings")}
              title={t("NAV.SETTINGS")}
              aria-label={t("NAV.SETTINGS")}
              class={[
                buttonVariants("ghost", "icon-sm"),
                "hidden sm:inline-flex",
              ]}
            >
              <span class="icon-[lucide--settings] size-4" aria-hidden="true" />
            </a>
            <a
              href={href("/signin")}
              class="ml-2 hidden h-9 items-center rounded-full bg-foreground/5 px-7 text-[15px] font-medium uppercase hover:bg-foreground/10 md:flex"
            >
              {t("TOP.SIGN_IN")}
            </a>
            <a
              href={href("/jobs")}
              class="ml-2 flex h-9 items-center rounded-full bg-foreground px-6 text-[15px] font-semibold text-background uppercase hover:bg-foreground/80"
            >
              {t("TOP.START")}
            </a>
          </div>
        </div>
      </header>

      <Show
        when={!isHome()}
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

      <footer class="border-t pb-20 sm:pb-0">
        <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-sm text-muted-foreground lg:px-8">
          <span class="font-display font-bold text-foreground">
            {env.VITE_APP_NAME}
          </span>
          <For each={mobile}>
            {(item) => (
              <a href={href(item.path)} class="hover:text-foreground">
                {t(item.key)}
              </a>
            )}
          </For>
          <a
            href="https://github.com/werkright"
            target="_blank"
            rel="noopener"
            class="ml-auto flex items-center gap-1.5 hover:text-foreground"
          >
            <span class="icon-[lucide--github] size-4" aria-hidden="true" />
            {t("FOOTER.OPEN_SOURCE")}
          </a>
        </div>
      </footer>

      <nav class="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t bg-card px-2 py-1.5 sm:hidden">
        <For each={mobile}>
          {(item) => (
            <a
              href={href(item.path)}
              aria-current={isActive(item.path) ? "page" : undefined}
              class="flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px] text-muted-foreground aria-[current=page]:text-foreground"
            >
              <span class={[item.icon, "size-5"]} aria-hidden="true" />
              {t(item.key)}
            </a>
          )}
        </For>
      </nav>
    </div>
  );
}
