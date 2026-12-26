import { Show } from "solid-js";
import { CompanyTile } from "@/components/elements/job/company-tile";
import { useLocale, useT } from "@/i18n";
import { EVENT_KINDS, STATUS_LABELS } from "@/lib/config/constants";
import {
  applicationLogo,
  isOpen,
  isOverdue,
  movedAt,
} from "@/lib/utils/applications";
import { cn } from "@/lib/utils/cn";
import { ago, formatDay, sourceName } from "@/lib/utils/format";
import {
  ApplicationStatus,
  EventKind,
  type ApplicationDetail,
} from "@/openapi";

const DOTS: Partial<Record<ApplicationStatus, string>> = {
  in_contact: "bg-brand/60",
  interviewing: "bg-brand",
  offer: "bg-brand",
  accepted: "bg-brand",
  draft: "bg-info",
  received: "bg-info",
};

/** One application in one line, the whole line opens its details. */
export function ApplicationLine(props: {
  application: ApplicationDetail;
  selected: boolean;
  onOpen: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const a = () => props.application;
  const from = () => {
    const source = a().source ?? a().job?.source;
    return (
      a().company ??
      (source && t("JOB.VIA", { source: sourceName(source, t) })) ??
      ""
    );
  };
  const over = () =>
    !isOpen(a().status) && a().status !== ApplicationStatus.draft;
  const dot = () =>
    cn("size-2 shrink-0 rounded-full bg-foreground/25", DOTS[a().status]);
  const last = () => a().timeline.findLast((e) => e.kind !== EventKind.note);
  const lastStep = () => {
    const event = last();
    const key = EVENT_KINDS.find((e) => e.kind === event?.kind)?.key;
    return key ? t(key) : "";
  };
  const when = () =>
    ago(
      Temporal.Instant.fromEpochMilliseconds(movedAt(a())).toString(),
      locale(),
    );
  const next = () => {
    const day = a().follow_up;
    if (day && isOpen(a().status))
      return t(
        isOverdue(a()) ? "APPLICATIONS.OVERDUE_SINCE" : "APPLICATIONS.NEXT_ON",
        { date: formatDay(day, locale()) },
      );
    return a().status === ApplicationStatus.draft
      ? t("APPLICATIONS.CHECK_DRAFT")
      : a().status === ApplicationStatus.received
        ? t("APPLICATIONS.ANSWER")
        : undefined;
  };
  return (
    <li>
      <button
        type="button"
        id={`line-${a().id}`}
        aria-expanded={props.selected ? "true" : "false"}
        class={cn(
          "flex min-h-14 w-full cursor-pointer scroll-my-20 items-center gap-3 px-3 py-2 text-left hover:bg-muted/60 focus-visible:-outline-offset-2",
          props.selected && "bg-muted",
        )}
        onClick={() => props.onOpen()}
      >
        <Show
          when={applicationLogo(a())}
          fallback={
            <span
              class="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-sm font-semibold text-muted-foreground uppercase"
              aria-hidden="true"
            >
              {from().slice(0, 1)}
            </span>
          }
        >
          {(job) => <CompanyTile job={job()} size="sm" />}
        </Show>
        <span class="flex min-w-0 flex-1 flex-col">
          <span class="flex items-baseline gap-2">
            <span
              class={cn(
                "min-w-0 truncate text-sm font-semibold",
                over() && "font-medium text-muted-foreground",
              )}
            >
              {from() || a().title}
            </span>
            <span class="ml-auto flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground md:hidden">
              <span class={dot()} aria-hidden="true" />
              <span class="sr-only">{t(STATUS_LABELS[a().status])}</span>
              {when()}
            </span>
          </span>
          <Show when={from()}>
            <span class="truncate text-[13px] text-muted-foreground">
              {a().title}
            </span>
          </Show>
        </span>
        <Show when={next()}>
          <span
            class={cn(
              "hidden shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium sm:block",
              isOverdue(a()) || !a().follow_up
                ? "bg-info/15 text-foreground"
                : "bg-muted text-muted-foreground",
            )}
          >
            {next()}
          </span>
        </Show>
        <span class="hidden w-32 shrink-0 items-center gap-2 text-[13px] md:flex">
          <span class={dot()} aria-hidden="true" />
          {t(STATUS_LABELS[a().status])}
        </span>
        <span
          class="hidden w-28 shrink-0 text-right text-[13px] text-muted-foreground md:block"
          title={lastStep()}
        >
          {when()}
        </span>
        <span
          class="icon-[lucide--chevron-right] size-4 shrink-0 text-muted-foreground max-md:hidden"
          aria-hidden="true"
        />
      </button>
    </li>
  );
}
