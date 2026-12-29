import { useNavigate } from "@solidjs/router";
import { For, Show, createMemo, createSignal } from "solid-js";
import { AccountAside } from "@/components/elements/collections/account-aside";
import { EarlyOffer } from "@/components/elements/collections/early-offer";
import { EmptyState } from "@/components/elements/feedback/empty-state";
import { ConfirmAction } from "@/components/elements/feedback/confirm-action";
import { AppPage } from "@/components/layout/app/app-page";
import { AddApplication } from "@/components/pages/applications/add-application";
import { ApplicationGroup } from "@/components/pages/applications/application-group";
import { ApplicationPanel } from "@/components/pages/applications/application-panel";
import { ApplicationsToolbar } from "@/components/pages/applications/applications-toolbar";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useLocale, useT } from "@/i18n";
import {
  searches,
  useHref,
  useRouteSearch,
  type RouteSearch,
} from "@/i18n/routing";
import { useSignInLink } from "@/hooks/ui/use-sign-in-link";
import { APPLICATION_GROUPS, STATUS_LABELS } from "@/lib/config/constants";
import {
  ApplicationStatus,
  Direction,
  type ApplicationDetail,
} from "@/openapi";
import {
  applicationsCsv,
  groupOf,
  isOverdue,
  movedAt,
} from "@/lib/utils/applications";
import { downloadFile } from "@/lib/utils/download";
import { sourceName } from "@/lib/utils/format";

/** The tracker: one line per application, grouped by what needs the user, the details in a panel beside the list. */
export default function Applications() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const signInLink = useSignInLink();
  const locale = useLocale();
  const navigate = useNavigate();
  const search = useRouteSearch(searches["/applications"]);
  const [query, setQuery] = createSignal(() => search().q);
  const group = () => search().group;
  const show = (next: Partial<RouteSearch<"/applications">>) =>
    navigate(
      href("/applications", undefined, {
        q: query(),
        group: group(),
        id: search().id,
        ...next,
      }),
      { replace: true, scroll: false },
    );

  const all = () => Object.values(collections.store.applications);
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
  /** The matches by group, what moved last first, overdue follow ups before everything. */
  const groups = createMemo(() => {
    const found = all()
      .filter(matches)
      .toSorted(
        (a, b) =>
          Number(isOverdue(b)) - Number(isOverdue(a)) ||
          movedAt(b) - movedAt(a),
      );
    return Map.groupBy(found, groupOf);
  });
  const inGroup = (id: RouteSearch<"/applications">["group"]) =>
    id ? (groups().get(id) ?? []) : [...groups().values()].flat();
  const visible = () => inGroup(group());
  const parts = () =>
    APPLICATION_GROUPS.filter(
      (id) => (!group() || id === group()) && inGroup(id).length,
    );
  const opened = () => collections.store.applications[search().id];
  /** Closes the details, the focus goes back to the line they belong to. */
  const close = () => {
    const id = search().id;
    show({ id: "" });
    setTimeout(() =>
      (
        document.getElementById(`line-${id}`) ??
        document.querySelector<HTMLElement>("main input")
      )?.focus(),
    );
  };
  const shelve = () => {
    for (const a of inGroup("quiet"))
      collections.update(a.id, { status: ApplicationStatus.archived });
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
    <AppPage aside={collections.me() ? <AccountAside /> : undefined}>
      <EarlyOffer />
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
          filter={group()}
          onFilter={(next) => show({ group: next })}
          count={(id) => inGroup(id).length}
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
                onClick={() => {
                  setQuery("");
                  show({ q: "", group: "" });
                }}
              >
                {t("FILTER.RESET")}
              </Button>
            </div>
          }
        >
          <div class="flex flex-col gap-4">
            <For each={parts()}>
              {(id) => (
                <ApplicationGroup
                  group={id}
                  applications={inGroup(id)}
                  open={group() === id || query().trim() !== ""}
                  selected={search().id}
                  onOpen={(application) => show({ id: String(application) })}
                  action={
                    id === "quiet" ? (
                      <ConfirmAction
                        variant="ghost"
                        size="chip"
                        title={t("APPLICATIONS.SHELVE_TITLE", {
                          n: inGroup(id).length,
                        })}
                        text={t("APPLICATIONS.SHELVE_TEXT")}
                        confirm={t("APPLICATIONS.SHELVE")}
                        onConfirm={shelve}
                      >
                        <span
                          class="icon-[lucide--archive] size-4"
                          aria-hidden="true"
                        />
                        {t("APPLICATIONS.SHELVE")}
                      </ConfirmAction>
                    ) : undefined
                  }
                />
              )}
            </For>
          </div>
        </Show>
      </Show>
      <Sheet
        open={opened() !== undefined}
        modal={false}
        disablePointerDismissal
        onOpenChange={(open) => !open && close()}
      >
        <SheetContent
          closeLabel={t("APPLICATIONS.CLOSE")}
          showOverlay={false}
          class="overflow-y-auto p-4 data-[side=right]:sm:max-w-md"
        >
          <SheetTitle class="sr-only">{opened()?.title}</SheetTitle>
          <Show when={opened()}>
            {(application) => (
              <ApplicationPanel application={application()} onRemoved={close} />
            )}
          </Show>
        </SheetContent>
      </Sheet>
    </AppPage>
  );
}
