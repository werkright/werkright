import { Title } from "@solidjs/meta";
import { Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useIsRouting } from "@solidjs/router";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useT } from "@/i18n";
import { searches, useHref, useRouteSearch } from "@/i18n/routing";
import { PAGE_TITLES } from "@/lib/config/constants";
import { LogoMark } from "@/components/elements/brand/logo-mark";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

/** Jobright's 64px header, the uppercase page title and the pill search, which keeps the country filter. */
export function AppHeader() {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  const search = useRouteSearch(searches["/jobs"]);
  const routing = useIsRouting();
  const title = () => {
    const current = route.current();
    return current ? PAGE_TITLES[current] : "NOT_FOUND.TITLE";
  };
  // Searching from the freelance list stays in freelance, from anywhere else it opens the job list.
  const list = () =>
    route.current() === "/freelance" ? "/freelance" : "/jobs";
  const onJobs = () => route.current() === list();
  // Beside a long title a phone has no room left for the search.
  const jobPage = () => /^\/(jobs|freelance)/.test(route.current() ?? "");
  return (
    <header class="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-4 bg-background px-4 shadow-[inset_0_-1px_0_var(--color-border)] lg:pr-80">
      <LogoMark class="md:hidden" />
      <Show when={title()}>
        {(key) => (
          <>
            <Title>{`${t(key())} · ${env.VITE_APP_NAME}`}</Title>
            <h1 class="truncate text-2xl/7 font-extrabold uppercase max-md:text-xl/7 md:shrink-0">
              {t(key())}
            </h1>
          </>
        )}
      </Show>
      <form
        action={href(list())}
        method="get"
        role="search"
        class={[
          "ml-auto min-w-0 flex-1 md:max-w-68",
          !jobPage() && "max-md:hidden",
        ]}
      >
        <InputGroup variant="pill">
          <InputGroupInput
            type="search"
            name="q"
            defaultValue={onJobs() ? search().q : ""}
            placeholder={t("SEARCH.PLACEHOLDER")}
            aria-label={t("SEARCH.SUBMIT")}
          />
          <InputGroupAddon>
            <span
              class={
                routing()
                  ? "icon-[lucide--loader-circle] size-4 animate-spin text-foreground"
                  : "icon-[lucide--search] size-4 text-foreground"
              }
              aria-hidden="true"
            />
          </InputGroupAddon>
        </InputGroup>
        <Show when={onJobs() && search().country}>
          {(country) => (
            <input type="hidden" name="country" value={country()} />
          )}
        </Show>
      </form>
    </header>
  );
}
