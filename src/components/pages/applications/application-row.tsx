import { For, Show } from "solid-js";
import { useLocale, useT } from "../../../i18n";
import { useHref } from "../../../i18n/routing";
import { STATUSES, STATUS_LABELS } from "../../../lib/config/constants";
import type { Application } from "../../../lib/types";
import { isOverdue } from "../../../lib/utils/applications";
import { sourceName } from "../../../lib/utils/format";
import { CompanyTile } from "../../elements/job/company-tile";
import { useCollections } from "../../provider/state/collections-provider";
import { Badge } from "../../ui/badge";
import { buttonVariants } from "../../ui/button";

const field =
  "h-8 rounded-lg bg-card px-2 text-[13px] ring-1 ring-foreground/10 outline-none focus-visible:ring-ring";

/** One tracked application: status, follow up date, note and remove. */
export function ApplicationRow(props: { application: Application }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const collections = useCollections();
  const a = () => props.application;
  const day = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(locale(), {
      dateStyle: "medium",
    });
  return (
    <article class="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <div class="flex flex-wrap items-center gap-3">
        <CompanyTile job={a().job} size="sm" />
        <div class="min-w-0 flex-1">
          <a
            href={href("/jobs/:id", { id: a().job.id })}
            class="block truncate font-semibold hover:underline"
          >
            {a().job.title}
          </a>
          <div class="truncate text-[13px] text-muted-foreground">
            {a().job.company ?? sourceName(a().job.source)} ·{" "}
            {t("APPLICATIONS.APPLIED_ON", { date: day(a().appliedAt) })}
          </div>
        </div>
        <Show when={isOverdue(a())}>
          <Badge variant="info">{t("APPLICATIONS.OVERDUE")}</Badge>
        </Show>
        <label class="flex items-center gap-2 text-[13px] text-muted-foreground">
          {t("APPLICATIONS.FOLLOW_UP")}
          <input
            type="date"
            class={field}
            value={a().followUp}
            onChange={(event) =>
              collections.update(a().job.id, {
                followUp: event.currentTarget.value,
              })
            }
          />
        </label>
        <select
          class={[field, "w-40"]}
          value={a().status}
          aria-label={t("APPLICATIONS.STATUS")}
          onChange={(event) => {
            const next = STATUSES.find(
              (status) => status === event.currentTarget.value,
            );
            if (next) collections.update(a().job.id, { status: next });
          }}
        >
          <For each={STATUSES}>
            {(status) => (
              <option value={status}>{t(STATUS_LABELS[status])}</option>
            )}
          </For>
        </select>
        <button
          type="button"
          class={buttonVariants("ghost", "icon-sm")}
          title={t("APPLICATIONS.REMOVE")}
          aria-label={t("APPLICATIONS.REMOVE")}
          onClick={() => collections.remove(a().job.id)}
        >
          <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
        </button>
      </div>
      <details open={a().note !== ""} class="group">
        <summary class="flex cursor-pointer list-none items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground">
          <span class="icon-[lucide--notebook-pen] size-4" aria-hidden="true" />
          {t("APPLICATIONS.NOTE")}
        </summary>
        <textarea
          class="mt-2 min-h-20 w-full rounded-lg bg-muted/50 p-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder={t("APPLICATIONS.NOTE_PLACEHOLDER")}
          value={a().note}
          onInput={(event) =>
            collections.update(a().job.id, {
              note: event.currentTarget.value,
            })
          }
        />
      </details>
    </article>
  );
}
