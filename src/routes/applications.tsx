import { For, Show, createSignal } from "solid-js";
import { CompanyTile, EmptyState } from "../components/job-parts";
import { Badge } from "../components/ui/badge";
import { buttonVariants } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useLocale, useT } from "../i18n";
import { useHref } from "../i18n/routing";
import {
  STATUSES,
  STATUS_LABELS,
  useCollections,
  type Application,
  type Status,
} from "../lib/collections";
import { sourceName } from "../lib/format";

const today = () => new Date().toISOString().slice(0, 10);
const isOpen = (status: Status) =>
  status === "applied" || status === "interviewing";
const isOverdue = (a: Application) =>
  isOpen(a.status) && a.followUp !== "" && a.followUp <= today();

const cell = (value: string) => `"${value.replaceAll('"', '""')}"`;

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-lg bg-card px-2.5 text-[13px] ring-1 ring-foreground/10 hover:bg-muted aria-pressed:bg-brand/15 aria-pressed:ring-brand/60";
const field =
  "h-8 rounded-lg bg-card px-2 text-[13px] ring-1 ring-foreground/10 outline-none focus-visible:ring-ring";

/** Jobright's applied list with a status per row, plus notes and follow ups. */
export default function Applications() {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const collections = useCollections();
  const [query, setQuery] = createSignal("");
  const [filter, setFilter] = createSignal<Status | "all">("all");

  const all = () => Object.values(collections.store.applications);
  const count = (status: Status) =>
    all().filter((a) => a.status === status).length;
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
  const day = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(locale(), {
      dateStyle: "medium",
    });

  const exportCsv = () => {
    const rows = all().map((a) =>
      [
        a.job.title,
        a.job.company ?? "",
        t(STATUS_LABELS[a.status]),
        a.appliedAt,
        a.followUp,
        a.note,
        a.job.url,
      ]
        .map(cell)
        .join(","),
    );
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "applications.csv";
    link.click();
    URL.revokeObjectURL(link.href);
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
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative w-full sm:w-64">
            <span
              class="pointer-events-none absolute top-1/2 left-2.5 icon-[lucide--search] size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query()}
              onInput={(event) => setQuery(event.currentTarget.value)}
              placeholder={t("APPLICATIONS.SEARCH")}
              class="h-8! bg-card! pl-8!"
            />
          </div>
          <button
            type="button"
            class={chip}
            aria-pressed={filter() === "all" ? "true" : "false"}
            onClick={() => setFilter("all")}
          >
            {t("APPLICATIONS.ALL")}
            <span class="text-muted-foreground">{all().length}</span>
          </button>
          <For each={STATUSES}>
            {(status) => (
              <button
                type="button"
                class={chip}
                aria-pressed={filter() === status ? "true" : "false"}
                onClick={() => setFilter(status)}
              >
                {t(STATUS_LABELS[status])}
                <span class="text-muted-foreground">{count(status)}</span>
              </button>
            )}
          </For>
          <button
            type="button"
            class={[buttonVariants("ghost", "sm"), "ml-auto"]}
            onClick={exportCsv}
          >
            <span class="icon-[lucide--download] size-4" aria-hidden="true" />
            {t("APPLICATIONS.EXPORT")}
          </button>
        </div>

        <Show
          when={visible().length}
          fallback={
            <p class="py-16 text-center text-muted-foreground">
              {t("APPLICATIONS.NO_MATCH")}
            </p>
          }
        >
          <For each={visible()}>
            {(a) => (
              <article class="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
                <div class="flex flex-wrap items-center gap-3">
                  <CompanyTile job={a.job} size="sm" />
                  <div class="min-w-0 flex-1">
                    <a
                      href={href("/jobs/:id", { id: a.job.id })}
                      class="block truncate font-semibold hover:underline"
                    >
                      {a.job.title}
                    </a>
                    <div class="truncate text-[13px] text-muted-foreground">
                      {a.job.company ?? sourceName(a.job.source)} ·{" "}
                      {t("APPLICATIONS.APPLIED_ON", { date: day(a.appliedAt) })}
                    </div>
                  </div>
                  <Show when={isOverdue(a)}>
                    <Badge variant="info">{t("APPLICATIONS.OVERDUE")}</Badge>
                  </Show>
                  <label class="flex items-center gap-2 text-[13px] text-muted-foreground">
                    {t("APPLICATIONS.FOLLOW_UP")}
                    <input
                      type="date"
                      class={field}
                      value={a.followUp}
                      onChange={(event) =>
                        collections.update(a.job.id, {
                          followUp: event.currentTarget.value,
                        })
                      }
                    />
                  </label>
                  <select
                    class={[field, "w-40"]}
                    value={a.status}
                    aria-label={t("APPLICATIONS.STATUS")}
                    onChange={(event) => {
                      const next = STATUSES.find(
                        (status) => status === event.currentTarget.value,
                      );
                      if (next) collections.update(a.job.id, { status: next });
                    }}
                  >
                    <For each={STATUSES}>
                      {(status) => (
                        <option value={status}>
                          {t(STATUS_LABELS[status])}
                        </option>
                      )}
                    </For>
                  </select>
                  <button
                    type="button"
                    class={buttonVariants("ghost", "icon-sm")}
                    title={t("APPLICATIONS.REMOVE")}
                    aria-label={t("APPLICATIONS.REMOVE")}
                    onClick={() => collections.remove(a.job.id)}
                  >
                    <span
                      class="icon-[lucide--trash-2] size-4"
                      aria-hidden="true"
                    />
                  </button>
                </div>
                <details open={a.note !== ""} class="group">
                  <summary class="flex cursor-pointer list-none items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground">
                    <span
                      class="icon-[lucide--notebook-pen] size-4"
                      aria-hidden="true"
                    />
                    {t("APPLICATIONS.NOTE")}
                  </summary>
                  <textarea
                    class="mt-2 min-h-20 w-full rounded-lg bg-muted/50 p-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    placeholder={t("APPLICATIONS.NOTE_PLACEHOLDER")}
                    value={a.note}
                    onInput={(event) =>
                      collections.update(a.job.id, {
                        note: event.currentTarget.value,
                      })
                    }
                  />
                </details>
              </article>
            )}
          </For>
        </Show>
      </Show>
    </div>
  );
}
