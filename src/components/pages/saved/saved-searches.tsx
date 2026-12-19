import { For, Show, createMemo } from "solid-js";
import { EmptyState } from "@/components/elements/feedback/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { useCollections } from "@/components/provider/state/collections-provider";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { getNewJobs } from "@/lib/api/queries";
import { cn } from "@/lib/utils/cn";
import { JobKind, type SavedSearch } from "@/openapi";

const listPath = (path: string): "/jobs" | "/freelance" =>
  path === "/freelance" ? "/freelance" : "/jobs";

function SearchRow(props: { search: SavedSearch }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const collections = useCollections();
  const path = () => listPath(props.search.path);
  const fresh = createMemo(() =>
    getNewJobs(
      path() === "/freelance" ? JobKind.freelance : JobKind.job,
      path(),
      props.search.query,
      props.search.seen_at,
    ),
  );
  const link = () =>
    props.search.query ? `${href(path())}?${props.search.query}` : href(path());
  return (
    <li class="flex items-center gap-3 p-3">
      <a href={link()} class="min-w-0 flex-1">
        <div class="truncate text-sm font-medium">{props.search.label}</div>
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
      <a
        href={link()}
        class={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        {t("SAVED.OPEN_SEARCH")}
      </a>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={t("SAVED.REMOVE_SEARCH")}
        onClick={() => collections.removeSearch(props.search.key)}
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
  return (
    <Show
      when={props.searches.length}
      fallback={
        <EmptyState
          icon="icon-[lucide--bookmark]"
          title={t("SAVED.NO_SEARCHES_TITLE")}
          text={t("SAVED.NO_SEARCHES_TEXT")}
          action={{ href: href("/jobs"), label: t("SAVED.BROWSE") }}
        />
      }
    >
      <ul class="flex flex-col divide-y divide-border rounded-xl bg-surface">
        <For each={props.searches}>{(s) => <SearchRow search={s} />}</For>
      </ul>
    </Show>
  );
}
