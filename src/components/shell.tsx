import type { ParentProps } from "solid-js";
import { For } from "solid-js";
import { Link, Meta, Title } from "@solidjs/meta";
import { useLocation, useSearchParams } from "@solidjs/router";
import { LOCALES, useLocale, useT, type MessageKey } from "../i18n";
import {
  switchLocaleHref,
  useHref,
  type StaticPathname,
} from "../i18n/routing";
import { LanguageToggle } from "./toggle/language-toggle";
import { ThemeToggle } from "./toggle/theme-toggle";
import { requestOrigin } from "../lib/origin";
import { buttonVariants } from "./ui/button";
import { Input } from "./ui/input";

const nav: { icon: string; key: MessageKey; path: StaticPathname }[] = [
  { icon: "icon-[lucide--briefcase]", key: "NAV.JOBS", path: "/" },
  { icon: "icon-[lucide--heart]", key: "NAV.SAVED", path: "/saved" },
  {
    icon: "icon-[lucide--file-text]",
    key: "NAV.APPLICATIONS",
    path: "/applications",
  },
  {
    icon: "icon-[lucide--circle-dollar-sign]",
    key: "NAV.SALARIES",
    path: "/salaries",
  },
];

/** App frame like Jobright: icon rail on the left, title and search on top. */
export default function Shell(props: ParentProps) {
  const t = useT();
  const href = useHref();
  const locale = useLocale();
  const location = useLocation();
  const origin = requestOrigin();
  const [params] = useSearchParams<{ q: string; country: string }>();
  return (
    <div class="flex min-h-screen">
      <Title>werkright</Title>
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
      <aside class="sticky top-0 flex h-screen w-16 shrink-0 flex-col items-center gap-1 border-r bg-card py-4">
        <a
          href={href("/")}
          class="mb-4 grid size-9 place-items-center rounded-lg bg-primary text-base font-bold text-primary-foreground"
          aria-label="werkright"
        >
          w
        </a>
        <For each={nav}>
          {(item) => (
            <a
              href={href(item.path)}
              title={t(item.key)}
              class={[buttonVariants("ghost", "icon"), "text-muted-foreground"]}
            >
              <span class={[item.icon, "size-5"]} aria-hidden="true" />
            </a>
          )}
        </For>
        <div class="mt-auto">
          <a
            href={href("/settings")}
            title={t("NAV.SETTINGS")}
            class={[buttonVariants("ghost", "icon"), "text-muted-foreground"]}
          >
            <span class="icon-[lucide--settings] size-5" aria-hidden="true" />
          </a>
        </div>
      </aside>
      <div class="flex min-w-0 flex-1 flex-col">
        <header class="sticky top-0 z-10 flex h-14 items-center gap-6 border-b bg-background/80 px-6 backdrop-blur">
          <h1 class="text-base font-semibold">{t("TOP.TITLE")}</h1>
          <form
            action={href("/")}
            method="get"
            class="relative ml-auto w-full max-w-sm"
          >
            <span
              class="pointer-events-none absolute top-1/2 left-2.5 icon-[lucide--search] size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              name="q"
              value={params.q ?? ""}
              placeholder={t("SEARCH.PLACEHOLDER")}
              class="pl-8!"
            />
            <input type="hidden" name="country" value={params.country ?? ""} />
            <button type="submit" class="sr-only">
              {t("SEARCH.SUBMIT")}
            </button>
          </form>
          <div class="flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
          </div>
          <a href={href("/signin")} class={buttonVariants()}>
            {t("TOP.SIGN_IN")}
          </a>
        </header>
        <main class="flex-1 px-6 py-5">{props.children}</main>
      </div>
    </div>
  );
}
