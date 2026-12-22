import { For, Show, createSignal } from "solid-js";
import ActivityCard from "@/components/elements/collections/activity-card";
import { UserRow } from "@/components/elements/account/user-row";
import { EmptyState } from "@/components/elements/feedback/empty-state";
import { AppPage } from "@/components/layout/app/app-page";
import { ApplicationRow } from "@/components/pages/applications/application-row";
import { ApplicationsToolbar } from "@/components/pages/applications/applications-toolbar";
import { useCollections } from "@/components/provider/state/collections-provider";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { STATUS_LABELS } from "@/lib/config/constants";
import type { ApplicationStatus } from "@/openapi";
import { applicationsCsv, isOverdue } from "@/lib/utils/applications";
import { downloadFile } from "@/lib/utils/download";

/** Jobright's Applied page, toolbar, rows with a status select, plus notes and follow ups. */
export default function Applications() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const [query, setQuery] = createSignal("");
  const [filter, setFilter] = createSignal<ApplicationStatus | "all">("all");

  const all = () => Object.values(collections.store.applications);
  const visible = () => {
    const words = query().toLowerCase().split(/\s+/).filter(Boolean);
    return all()
      .filter((a) => filter() === "all" || a.status === filter())
      .filter((a) => {
        const text = `${a.title} ${a.company ?? ""}`.toLowerCase();
        return words.every((word) => text.includes(word));
      })
      .toSorted(
        (a, b) =>
          Number(isOverdue(b)) - Number(isOverdue(a)) ||
          b.updated_at.localeCompare(a.updated_at),
      );
  };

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
            more={{
              href: href("/get-agent"),
              label: t("GET_AGENT.EMPTY_LINK"),
            }}
          />
        }
      >
        <ApplicationsToolbar
          query={query()}
          onQuery={setQuery}
          filter={filter()}
          onFilter={setFilter}
          total={all().length}
          count={(status) => all().filter((a) => a.status === status).length}
          canAdd={collections.me() !== null}
          onExport={() =>
            downloadFile(
              applicationsCsv(all(), (status) => t(STATUS_LABELS[status])),
              "applications.csv",
              "text/csv",
            )
          }
        />
        <Show
          when={visible().length}
          fallback={
            <p class="py-16 text-center text-muted-foreground">
              {t("APPLICATIONS.NO_MATCH")}
            </p>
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
