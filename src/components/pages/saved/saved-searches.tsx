import { For, Show, createMemo } from "solid-js";
import { EmptyState } from "@/components/elements/feedback/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { useCollections } from "@/components/provider/state/collections-provider";
import { useLocale, useT } from "@/i18n";
import { readSearch, searches, useHref } from "@/i18n/routing";
import { useSignInLink } from "@/hooks/ui/use-sign-in-link";
import { getNewJobs } from "@/lib/api/queries";
import { searchLabel } from "@/lib/utils/search-label";
import { JobKind, type SavedSearch } from "@/openapi";

const listPath = (path: string): "/jobs" | "/freelance" =>
  path === "/freelance" ? "/freelance" : "/jobs";

function SearchRow(props: { search: SavedSearch }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const collections = useCollections();
  const path = () => listPath(props.search.path);
  const kind = () =>
    path() === "/freelance" ? JobKind.freelance : JobKind.job;
  const fresh = createMemo(() =>
    getNewJobs(kind(), path(), props.search.query, props.search.seen_at),
  );
  const link = () =>
    props.search.query ? `${href(path())}?${props.search.query}` : href(path());
  return (
    <li class="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
      <a href={link()} class="group min-w-0 flex-1 basis-full sm:basis-0">
        <div class="truncate text-sm font-medium group-hover:underline">
          {searchLabel(
            t,
            locale(),
            kind(),
            readSearch(searches[path()], `?${props.search.query}`),
          )}
        </div>
        <div class="text-xs text-muted-foreground">
          {t(path() === "/freelance" ? "NAV.FREELANCE" : "NAV.JOBS")}
        </div>
      </a>
      <Show when={fresh().total}>
        <Badge variant="mint" size="tag">
          {t("SAVED.NEW", {
            n: `${fresh().total.toLocaleString(locale())}${fresh().capped ? "+" : ""}`,
          })}
        </Badge>
      </Show>
      <Toggle
        variant="chip"
        size="sm"
        pressed={props.search.notify}
        disabled={!collections.me()}
        title={t(collections.me() ? "SAVED.NOTIFY_ON" : "SAVED.NOTIFY_SIGNIN")}
        onPressedChange={(on) => collections.setNotify(props.search.key, on)}
      >
        <span class="icon-[lucide--mail] size-4" aria-hidden="true" />
        {t("SAVED.NOTIFY")}
      </Toggle>
      <Button
        variant="ghost"
        size="icon-sm"
        class="max-sm:ml-auto"
        aria-label={t("SAVED.REMOVE_SEARCH")}
        onClick={(event) => {
          // A double click must not also remove the row that moves under the pointer.
          if (event.detail < 2) collections.removeSearch(props.search.key);
        }}
      >
        <span class="icon-[lucide--x] size-4" aria-hidden="true" />
      </Button>
    </li>
  );
}

/** The saved list searches, each with the jobs found since it was last opened. */
export function SavedSearches(props: { searches: SavedSearch[] }) {
  const t = useT();
  const href = useHref();
  const signInLink = useSignInLink();
  return (
    <Show
      when={props.searches.length}
      fallback={
        <EmptyState
          icon="icon-[lucide--bookmark]"
          title={t("SAVED.NO_SEARCHES_TITLE")}
          text={t("SAVED.NO_SEARCHES_TEXT")}
          action={{ href: href("/jobs"), label: t("SAVED.BROWSE") }}
          more={signInLink()}
        />
      }
    >
      <ul class="flex flex-col divide-y divide-border rounded-xl bg-card ring-1 ring-border ring-inset">
        <For each={props.searches}>{(s) => <SearchRow search={s} />}</For>
      </ul>
    </Show>
  );
}
