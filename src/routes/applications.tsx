import { useNavigate } from "@solidjs/router";
import { For, Show, createMemo, createSignal, untrack } from "solid-js";
import ActivityCard from "@/components/elements/collections/activity-card";
import { UserRow } from "@/components/elements/account/user-row";
import { EmptyState } from "@/components/elements/feedback/empty-state";
import { AppPage } from "@/components/layout/app/app-page";
import { AddApplication } from "@/components/pages/applications/add-application";
import { ApplicationRow } from "@/components/pages/applications/application-row";
import { ApplicationsToolbar } from "@/components/pages/applications/applications-toolbar";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n";
import {
  searches,
  useHref,
  useRouteSearch,
  type RouteSearch,
} from "@/i18n/routing";
import { useSignInLink } from "@/hooks/ui/use-sign-in-link";
import { STATUS_LABELS } from "@/lib/config/constants";
import { Direction, type ApplicationDetail } from "@/openapi";
import { applicationsCsv, isOverdue } from "@/lib/utils/applications";
import { downloadFile } from "@/lib/utils/download";
import { sourceName } from "@/lib/utils/format";

/** Jobright's Applied page, toolbar, rows with a status select, plus notes and follow ups. */
export default function Applications() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const signInLink = useSignInLink();
  const locale = useLocale();
  const navigate = useNavigate();
  const search = useRouteSearch(searches["/applications"]);
  const [query, setQuery] = createSignal(() => search().q);
  const filter = () => search().status;
  const show = (next: Partial<RouteSearch<"/applications">>) =>
    navigate(
      href("/applications", undefined, {
        q: query(),
        status: filter(),
        ...next,
      }),
      { replace: true, scroll: false },
    );

  const all = () => Object.values(collections.store.applications);
  const inFilter = (status: RouteSearch<"/applications">["status"]) =>
    all().filter(
      (a) => !status || (status === "due" ? isOverdue(a) : a.status === status),
    );
  /** The ids in list order, new ones first. An edit moves no row, only a new search or filter sorts again. */
  const order = createMemo<{ view: string; ids: string[] }>((last) => {
    const view = `${filter()} ${query()}`;
    const ids = Object.keys(collections.store.applications);
    const kept =
      last?.view === view ? last.ids.filter((id) => ids.includes(id)) : [];
    const fresh = untrack(() =>
      all()
        .filter((a) => !kept.includes(String(a.id)))
        .toSorted(
          (a, b) =>
            Number(isOverdue(b)) - Number(isOverdue(a)) ||
            b.updated_at.localeCompare(a.updated_at),
        ),
    );
    return { view, ids: [...fresh.map((a) => String(a.id)), ...kept] };
  });
  const matches = (a: ApplicationDetail) => {
    const text = [a.title, a.company, a.note, a.location, a.source]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return query()
      .toLowerCase()
      .split(/\s+/)
      .every((word) => text.includes(word));
  };
  const visible = () => {
    const ids = order().ids;
    return inFilter(filter())
      .filter(matches)
      .toSorted(
        (a, b) => ids.indexOf(String(a.id)) - ids.indexOf(String(b.id)),
      );
  };
  const exportCsv = () =>
    downloadFile(
      applicationsCsv(
        visible(),
        [
          t("APPLICATIONS.TITLE"),
          t("APPLICATIONS.COMPANY"),
          t("APPLICATIONS.DIRECTION"),
          t("APPLICATIONS.STATUS"),
          t("APPLICATIONS.DATE_APPLIED"),
          t("APPLICATIONS.FOLLOW_UP"),
          t("APPLICATIONS.LOCATION"),
          t("APPLICATIONS.PAY"),
          t("APPLICATIONS.SOURCE"),
          t("APPLICATIONS.URL"),
          t("APPLICATIONS.NOTE"),
        ],
        // A German Excel splits columns at the semicolon.
        locale() === "de" ? ";" : ",",
        {
          status: (status) => t(STATUS_LABELS[status]),
          source: (source) => sourceName(source, t),
          direction: (direction) =>
            t(
              direction === Direction.inbound
                ? "APPLICATIONS.INBOUND"
                : "APPLICATIONS.OUTBOUND",
            ),
        },
      ),
      t("APPLICATIONS.EXPORT_FILE"),
      "text/csv",
    );

  return (
    <AppPage
      aside={
        <>
          <UserRow />
          <ActivityCard />
        </>
      }
    >
      <Show
        when={all().length}
        fallback={
          <EmptyState
            icon="icon-[lucide--list-checks]"
            title={t("APPLICATIONS.EMPTY_TITLE")}
            text={t("APPLICATIONS.EMPTY_TEXT")}
            action={{ href: href("/jobs"), label: t("SAVED.BROWSE") }}
            more={
              signInLink() ?? {
                href: href("/get-agent"),
                label: t("GET_AGENT.EMPTY_LINK"),
              }
            }
          >
            <Show when={collections.me()}>
              <div class="mt-3">
                <AddApplication />
              </div>
            </Show>
          </EmptyState>
        }
      >
        <ApplicationsToolbar
          query={query()}
          onQuery={(q) => {
            setQuery(q);
            show({ q });
          }}
          filter={filter()}
          onFilter={(status) => show({ status })}
          count={(status) => inFilter(status).filter(matches).length}
          canAdd={collections.me() !== null}
          onExport={exportCsv}
        />
        <Show
          when={visible().length}
          fallback={
            <div class="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
              <p>{t("APPLICATIONS.NO_MATCH")}</p>
              <Button
                variant="chip"
                size="chip"
                onClick={() => show({ q: "", status: "" })}
              >
                {t("FILTER.RESET")}
              </Button>
            </div>
          }
        >
          <div class="flex flex-col gap-3">
            <For each={visible()}>
              {(application) => <ApplicationRow application={application} />}
            </For>
          </div>
        </Show>
      </Show>
    </AppPage>
  );
}
