import { For, Show, createSignal, onSettled } from "solid-js";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useLandingKind } from "@/hooks/ui/use-landing-kind";
import { useSigninHref } from "@/hooks/ui/use-signin-href";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import {
  COLLECTIONS_NAV,
  HERO_ROUTES,
  KIND_NAV,
  SALARIES_NAV,
} from "@/lib/config/constants";
import { Logo } from "@/components/elements/brand/logo";
import { useCollections } from "@/components/provider/state/collections-provider";
import { LanguageToggle } from "@/components/toggle/language-toggle";
import { ThemeToggle } from "@/components/toggle/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { JobKind } from "@/openapi";
import { MenuButton } from "./menu-button";
import { UserMenu } from "./user-menu";

/** Jobright's landing header: logo, centered pill nav, sign in and join pills. */
export function Navbar() {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  const signinHref = useSigninHref();
  const collections = useCollections();
  // Jobright's header is part of the mint hero at the top and turns white once scrolled.
  const [scrolled, setScrolled] = createSignal(false);
  const onScroll = () => setScrolled(window.scrollY > 40);
  onSettled(() => {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  });
  const landing = useLandingKind();
  const onLanding = () => route.current() === "/";
  const onHero = () => {
    const current = route.current();
    return current !== undefined && HERO_ROUTES.includes(current);
  };
  // On the landing page the switch picks the category the page shows, elsewhere it navigates.
  const selected = (item: (typeof KIND_NAV)[number]) =>
    landing.kind() === item.kind;
  const segmentHref = (item: (typeof KIND_NAV)[number]) =>
    onLanding()
      ? href("/", undefined, {
          kind: item.kind === JobKind.job ? undefined : item.kind,
        })
      : href(item.path);

  return (
    <header
      class={[
        "sticky top-0 z-20 transition-colors",
        onHero() && !scrolled()
          ? "bg-hero"
          : "bg-card shadow-[inset_0_-0.5px_0_var(--color-border)]",
      ]}
    >
      <div class="flex h-15 items-center gap-2 px-4 lg:grid lg:h-19 lg:grid-cols-[auto_1fr_auto] lg:px-6 xl:grid-cols-[1fr_auto_1fr] xl:px-16">
        <div class="flex min-w-0 items-center gap-2 lg:gap-3">
          <MenuButton />
          <span class="max-lg:zoom-[0.7]">
            <Logo />
          </span>
        </div>
        <nav class="hidden items-center justify-self-center rounded-[60px] bg-card p-1 pr-4 shadow-[0_0_2px_0.5px_rgb(0_10_20/0.04),0_0_8px_0_rgb(0_10_20/0.04)] lg:flex xl:pr-6">
          <div class="flex rounded-[36px] bg-foreground p-0.5">
            <For each={KIND_NAV}>
              {(item) => (
                <a
                  href={segmentHref(item)}
                  aria-current={route.isActive(item.path) ? "page" : undefined}
                  data-selected={selected(item) ? "true" : undefined}
                  class="flex h-8 w-24 items-center justify-center rounded-4xl text-sm font-semibold text-background xl:w-30 data-selected:bg-card data-selected:text-foreground"
                >
                  {t(item.key)}
                </a>
              )}
            </For>
          </div>
          <div class="ml-4 flex items-center gap-4 xl:ml-6 xl:gap-11">
            <For each={[SALARIES_NAV, ...COLLECTIONS_NAV]}>
              {(item) => (
                <a
                  href={href(item.path)}
                  aria-current={route.isActive(item.path) ? "page" : undefined}
                  class="flex items-center gap-1.5 text-[13px]/4 hover:underline aria-[current=page]:font-semibold"
                >
                  {t(item.key)}
                  <Show when={collections.count(item.path)}>
                    {(n) => (
                      <span class="rounded-full bg-brand/20 px-1.5 text-[11px] font-semibold">
                        {n()}
                      </span>
                    )}
                  </Show>
                </a>
              )}
            </For>
          </div>
        </nav>
        <div class="ml-auto flex items-center gap-2 lg:ml-0 lg:justify-end lg:gap-3">
          <div class="hidden items-center lg:flex">
            <LanguageToggle />
            <span class="hidden xl:block">
              <ThemeToggle />
            </span>
          </div>
          <Show
            when={collections.me()}
            fallback={
              <>
                <a
                  href={signinHref()}
                  class={cn(
                    buttonVariants({ variant: "soft", size: "header" }),
                    "hidden lg:inline-flex",
                  )}
                >
                  {t("TOP.SIGN_IN")}
                </a>
                <a
                  href={signinHref()}
                  class="hidden text-sm/5 font-bold whitespace-nowrap uppercase min-[400px]:inline lg:hidden"
                >
                  {t("TOP.SIGN_IN")}
                </a>
              </>
            }
          >
            {(me) => <UserMenu me={me()} />}
          </Show>
          <Show when={!collections.me()}>
            <a
              href={href(landing.list())}
              class={cn(
                buttonVariants({ size: "header" }),
                "hidden font-bold lg:inline-flex",
              )}
            >
              {t("TOP.START")}
            </a>
            <a
              href={href(landing.list())}
              class={cn(buttonVariants({ size: "header-sm" }), "lg:hidden")}
            >
              {t("TOP.START")}
            </a>
          </Show>
        </div>
      </div>
    </header>
  );
}
