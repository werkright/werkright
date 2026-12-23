import { Meta, Title } from "@solidjs/meta";
import { For, Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useIsRouting } from "@solidjs/router";
import { Dynamic } from "@solidjs/web";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useCollections } from "@/components/provider/state/collections-provider";
import { useT } from "@/i18n";
import { searches, useHref, useRouteSearch } from "@/i18n/routing";
import { PAGE_TITLES } from "@/lib/config/constants";
import { LogoMark } from "@/components/elements/brand/logo-mark";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

/** Jobright's 64px header, the uppercase page title and the pill search, which keeps the list's filters. */
export function AppHeader() {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  const search = useRouteSearch(searches["/jobs"]);
  const routing = useIsRouting();
  const collections = useCollections();
  const title = () => {
    const current = route.current();
    return current ? PAGE_TITLES[current] : "NOT_FOUND.TITLE";
  };
  // Searching from the freelance list or a project stays in freelance.
  const list = () =>
    route.current()?.startsWith("/freelance") ? "/freelance" : "/jobs";
  const onJobs = () => route.current() === list();
  // The search shows only where it searches what the page lists.
  const jobPage = () => /^\/(jobs|freelance)/.test(route.current() ?? "");
  return (
    <header
      class={[
        "sticky top-0 z-20 flex h-16 shrink-0 items-center gap-4 bg-background px-4 shadow-[inset_0_-1px_0_var(--color-border)]",
        // Ends where the page's right column starts, a guest's lists have none.
        (collections.me() || route.current()?.endsWith(":id")) && "xl:pr-80",
      ]}
    >
      <LogoMark class="md:hidden" />
      <Show when={title()}>
        {(key) => (
          <>
            <Title>{`${t(key())} · ${env.VITE_APP_NAME}`}</Title>
            <Meta property="og:title" content={t(key())} />
            <Dynamic
              // On a job's page its title is the main heading.
              component={route.current()?.endsWith(":id") ? "p" : "h1"}
              class="truncate text-2xl/7 font-extrabold uppercase max-md:text-xl/7 md:shrink-0"
            >
              {t(key())}
            </Dynamic>
          </>
        )}
      </Show>
      <form
        action={href(list())}
        method="get"
        role="search"
        class={["ml-auto min-w-0 flex-1 md:max-w-68", !jobPage() && "hidden"]}
      >
        <InputGroup variant="pill">
          <InputGroupInput
            type="search"
            name="q"
            maxlength={100}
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
        <Show when={onJobs()}>
          <For
            each={Object.entries(search()).filter(
              ([key, value]) => key !== "q" && key !== "page" && value,
            )}
            keyed={(entry) => entry[0]}
          >
            {(entry) => (
              <input type="hidden" name={entry()[0]} value={entry()[1]} />
            )}
          </For>
        </Show>
      </form>
    </header>
  );
}
