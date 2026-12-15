import { For, Show, createSignal } from "solid-js";
import { EmptyState } from "../components/elements/feedback/empty-state";
import { ApplicationRow } from "../components/pages/applications/application-row";
import { ApplicationsToolbar } from "../components/pages/applications/applications-toolbar";
import { useCollections } from "../components/provider/state/collections-provider";
import { useT } from "../i18n";
import { useHref } from "../i18n/routing";
import { STATUS_LABELS } from "../lib/config/constants";
import type { ApplicationStatus } from "../openapi/model";
import { applicationsCsv, isOverdue } from "../lib/utils/applications";
import { downloadFile } from "../lib/utils/download";

/** Jobright's applied list with a status per row, plus notes and follow ups. */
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
        const text = `${a.job.title} ${a.job.company ?? ""}`.toLowerCase();
        return words.every((word) => text.includes(word));
      })
      .toSorted(
        (a, b) =>
          Number(isOverdue(b)) - Number(isOverdue(a)) ||
          b.appliedAt.localeCompare(a.appliedAt),
      );
  };

  return (
    <div class="mx-auto flex max-w-5xl flex-col gap-3">
      <Show
        when={all().length}
        fallback={
          <EmptyState
            icon="icon-[lucide--list-checks]"
            title={t("APPLICATIONS.EMPTY_TITLE")}
            text={t("APPLICATIONS.EMPTY_TEXT")}
            action={{ href: href("/jobs"), label: t("SAVED.BROWSE") }}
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
          <For each={visible()}>
            {(application) => <ApplicationRow application={application} />}
          </For>
        </Show>
      </Show>
    </div>
  );
}
