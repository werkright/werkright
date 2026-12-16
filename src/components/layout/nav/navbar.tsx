import { For, Show, createSignal, onSettled } from "solid-js";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import {
  COLLECTIONS_NAV,
  EXPLORE_NAV,
  SETTINGS_NAV,
} from "@/lib/config/constants";
import { Logo } from "@/components/elements/brand/logo";
import { UserMenu } from "./user-menu";
import { useCollections } from "@/components/provider/state/collections-provider";
import { LanguageToggle } from "@/components/toggle/language-toggle";
import { ThemeToggle } from "@/components/toggle/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/** Jobright's landing header: logo, pill nav, sign in and join pills. */
export function Navbar() {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  const collections = useCollections();
  const counts: Record<string, () => number> = {
    "/saved": collections.counts.saved,
    "/applications": collections.counts.applications,
  };
  // Jobright's header is part of the mint hero at the top and turns plain once scrolled.
  const [scrolled, setScrolled] = createSignal(false);
  const onScroll = () => setScrolled(window.scrollY > 40);
  onSettled(() => {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  });

  return (
    <header
      class={[
        "sticky top-0 z-20 backdrop-blur",
        route.current() === "/" && !scrolled()
          ? "bg-hero"
          : "bg-background/90 shadow-xs",
      ]}
    >
      <div class="mx-auto flex h-19 max-w-7xl items-center gap-4 px-4 lg:px-8">
        <Logo />
        <nav class="mx-auto hidden items-center gap-1 rounded-full bg-card p-1 shadow-xs ring-1 ring-foreground/5 lg:flex">
          <div class="flex rounded-full bg-foreground p-0.5">
            <For each={EXPLORE_NAV}>
              {(item) => (
                <a
                  href={href(item.path)}
                  aria-current={route.isActive(item.path) ? "page" : undefined}
                  class="rounded-full px-5 py-1.5 text-[15px] font-semibold text-background aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:ring-2 aria-[current=page]:ring-foreground"
                >
                  {t(item.key)}
                </a>
              )}
            </For>
          </div>
          <For each={COLLECTIONS_NAV}>
            {(item) => (
              <a
                href={href(item.path)}
                aria-current={route.isActive(item.path) ? "page" : undefined}
                class="flex items-center gap-1.5 rounded-full px-5 py-1.5 text-[13px] hover:bg-muted aria-[current=page]:font-semibold"
              >
                {t(item.key)}
                <Show when={counts[item.path]?.()}>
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
          <Tooltip>
            <TooltipTrigger
              aria-label={t(SETTINGS_NAV.key)}
              render={(trigger) => (
                <a
                  {...trigger}
                  href={href(SETTINGS_NAV.path)}
                  class={cn(
                    buttonVariants({ variant: "ghost", size: "icon-sm" }),
                    "hidden sm:inline-flex",
                  )}
                />
              )}
            >
              <span class={[SETTINGS_NAV.icon, "size-4"]} aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent>{t(SETTINGS_NAV.key)}</TooltipContent>
          </Tooltip>
          <Show
            when={collections.me()}
            fallback={
              <span class="ml-2 hidden md:block">
                <a
                  href={href("/signin")}
                  class={cn(
                    buttonVariants({ variant: "secondary", size: "pill-sm" }),
                    "uppercase",
                  )}
                >
                  {t("TOP.SIGN_IN")}
                </a>
              </span>
            }
          >
            {(me) => <UserMenu me={me()} />}
          </Show>
          <a
            href={href("/jobs")}
            class={cn(buttonVariants({ size: "pill-sm" }), "ml-2 uppercase")}
          >
            {t("TOP.START")}
          </a>
        </div>
      </div>
    </header>
  );
}
