import { Link, Meta, Title } from "@solidjs/meta";
import { useLocation, useSearchParams } from "@solidjs/router";
import { For, Show, type ParentProps } from "solid-js";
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
import { Input } from "./ui/input";

type NavItem = {
  icon: string;
  key: MessageKey;
  path: StaticPathname;
  count?: () => number;
};

/** Page title in the header, like Jobright's uppercase "JOBS". */
const TITLES: Record<Pathname, MessageKey> = {
  "/": "NAV.JOBS",
  "/jobs/:id": "NAV.JOBS",
  "/saved": "NAV.SAVED",
  "/applications": "NAV.APPLICATIONS",
  "/salaries": "NAV.SALARIES",
  "/settings": "NAV.SETTINGS",
  "/signin": "TOP.SIGN_IN",
};

/** App frame like Jobright: sidebar with sections, header with title and search. */
export default function Shell(props: ParentProps) {
  const t = useT();
  const href = useHref();
  const locale = useLocale();
  const location = useLocation();
  const collections = useCollections();
  const origin = requestOrigin();
  const [params] = useSearchParams<{ q: string; country: string }>();
  const current = () => matchRoute(location.pathname, locale())?.path;
  const isActive = (path: StaticPathname) =>
    current() === path || (path === "/" && current() === "/jobs/:id");

  const sections: { key: MessageKey; items: NavItem[] }[] = [
    {
      key: "NAV.EXPLORE",
      items: [
        { icon: "icon-[lucide--briefcase]", key: "NAV.JOBS", path: "/" },
        {
          icon: "icon-[lucide--circle-dollar-sign]",
          key: "NAV.SALARIES",
          path: "/salaries",
        },
      ],
    },
    {
      key: "NAV.COLLECTIONS",
      items: [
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
      ],
    },
  ];
  const mobile = sections.flatMap((section) => section.items);

  const navLink = (item: NavItem) => (
    <a
      href={href(item.path)}
      title={t(item.key)}
      aria-current={isActive(item.path) ? "page" : undefined}
      class="flex h-9 items-center justify-center gap-2 rounded-lg px-2 text-[13px] text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground xl:justify-start"
    >
      <span class={[item.icon, "size-4 shrink-0"]} aria-hidden="true" />
      <span class="hidden flex-1 xl:inline">{t(item.key)}</span>
      <Show when={item.count?.()}>
        {(n) => (
          <span class="hidden rounded-md bg-muted px-1.5 text-[11px] text-muted-foreground xl:inline">
            {n()}
          </span>
        )}
      </Show>
    </a>
  );

  return (
    <div class="flex min-h-screen">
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

      <aside class="sticky top-0 hidden h-screen w-16 shrink-0 flex-col border-r bg-card sm:flex xl:w-60">
        <a
          href={href("/")}
          class="flex h-16 shrink-0 items-center justify-center gap-2.5 px-4 xl:justify-start"
          aria-label={env.VITE_APP_NAME}
        >
          <span class="grid size-8 place-items-center rounded-lg bg-brand text-base font-bold text-brand-foreground">
            w
          </span>
          <span class="hidden text-lg font-bold tracking-tight xl:inline">
            {env.VITE_APP_NAME}
          </span>
        </a>
        <nav class="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-2 xl:px-4">
          <For each={sections}>
            {(section) => (
              <div class="flex flex-col gap-0.5">
                <div class="hidden px-2 pb-1 text-[11px] font-medium text-muted-foreground xl:block">
                  {t(section.key)}
                </div>
                <For each={section.items}>{navLink}</For>
              </div>
            )}
          </For>
        </nav>
        <div class="border-t px-3 py-3 xl:px-4">
          {navLink({
            icon: "icon-[lucide--settings]",
            key: "NAV.SETTINGS",
            path: "/settings",
          })}
        </div>
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <header class="sticky top-0 z-10 flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 border-b bg-background/80 px-4 py-3 backdrop-blur sm:py-0">
          <h1 class="text-2xl font-extrabold tracking-tight uppercase">
            {t(TITLES[current() ?? "/"])}
          </h1>
          <form
            action={href("/")}
            method="get"
            class="relative order-last w-full md:order-none md:ml-auto md:w-72 lg:w-80"
          >
            <span
              class="pointer-events-none absolute top-1/2 left-3 icon-[lucide--search] size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              name="q"
              value={params.q ?? ""}
              placeholder={t("SEARCH.PLACEHOLDER")}
              class="rounded-full! border-transparent! bg-foreground/5! pl-9!"
            />
            <input type="hidden" name="country" value={params.country ?? ""} />
            <button type="submit" class="sr-only">
              {t("SEARCH.SUBMIT")}
            </button>
          </form>
          <div class="ml-auto flex items-center gap-1 md:ml-0">
            <LanguageToggle />
            <ThemeToggle />
            <a href={href("/signin")} class={[buttonVariants(), "ml-2"]}>
              {t("TOP.SIGN_IN")}
            </a>
          </div>
        </header>
        <main class="flex-1 p-4 pb-24 sm:pb-6">{props.children}</main>
      </div>

      <nav class="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t bg-card px-2 py-1.5 sm:hidden">
        <For
          each={[
            ...mobile,
            {
              icon: "icon-[lucide--settings]",
              key: "NAV.SETTINGS",
              path: "/settings",
            } satisfies NavItem,
          ]}
        >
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
