import type { ParentProps } from "solid-js";
import { For } from "solid-js";
import { Meta, Title } from "@solidjs/meta";
import { useSearchParams } from "@solidjs/router";
import { useLocale, useT, type MessageKey } from "../i18n";
import Icon, { type IconName } from "./icon";
import { buttonVariants } from "./ui/button";
import { Input } from "./ui/input";

const nav: { icon: IconName; key: MessageKey; path: string }[] = [
  { icon: "jobs", key: "NAV.JOBS", path: "" },
  { icon: "saved", key: "NAV.SAVED", path: "/saved" },
  { icon: "applications", key: "NAV.APPLICATIONS", path: "/applications" },
  { icon: "salaries", key: "NAV.SALARIES", path: "/salaries" },
];

/** App frame like Jobright: icon rail on the left, title and search on top. */
export default function Shell(props: ParentProps) {
  const t = useT();
  const locale = useLocale();
  const [params] = useSearchParams<{ q: string; country: string }>();
  return (
    <div class="flex min-h-screen">
      <Title>werkright</Title>
      <Meta name="description" content={t("META.DESCRIPTION")} />
      <aside class="sticky top-0 flex h-screen w-16 shrink-0 flex-col items-center gap-1 border-r bg-card py-4">
        <a
          href={`/${locale()}`}
          class="mb-4 grid size-9 place-items-center rounded-lg bg-primary text-base font-bold text-primary-foreground"
          aria-label="werkright"
        >
          w
        </a>
        <For each={nav}>
          {(item) => (
            <a
              href={`/${locale()}${item.path}`}
              title={t(item.key)}
              class={[buttonVariants("ghost", "icon"), "text-muted-foreground"]}
            >
              <Icon name={item.icon} />
            </a>
          )}
        </For>
        <div class="mt-auto">
          <a
            href={`/${locale()}/settings`}
            title={t("NAV.SETTINGS")}
            class={[buttonVariants("ghost", "icon"), "text-muted-foreground"]}
          >
            <Icon name="settings" />
          </a>
        </div>
      </aside>
      <div class="flex min-w-0 flex-1 flex-col">
        <header class="sticky top-0 z-10 flex h-14 items-center gap-6 border-b bg-background/80 px-6 backdrop-blur">
          <h1 class="text-base font-semibold">{t("TOP.TITLE")}</h1>
          <form
            action={`/${locale()}`}
            method="get"
            class="relative ml-auto w-full max-w-sm"
          >
            <Icon
              name="search"
              class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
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
          <a href={`/${locale()}/signin`} class={buttonVariants()}>
            {t("TOP.SIGN_IN")}
          </a>
        </header>
        <main class="flex-1 px-6 py-5">{props.children}</main>
      </div>
    </div>
  );
}
