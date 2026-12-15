import { Show } from "solid-js";
import { useLocale, useT, type MessageKey } from "../i18n";
import type { Job } from "../openapi";
import { useCollections } from "../lib/collections";
import { payRange } from "../lib/format";

const periods: Record<string, MessageKey> = {
  hour: "PERIOD.HOUR",
  day: "PERIOD.DAY",
  week: "PERIOD.WEEK",
  month: "PERIOD.MONTH",
  year: "PERIOD.YEAR",
};

export function workplaceKey(w?: string | null): MessageKey | null {
  const v = (w ?? "").toLowerCase();
  if (v.includes("remote")) return "JOB.WORKPLACE.REMOTE";
  if (v.includes("hybrid")) return "JOB.WORKPLACE.HYBRID";
  if (v.includes("onsite") || v.includes("on-site") || v.includes("office"))
    return "JOB.WORKPLACE.ONSITE";
  return null;
}

/** The posting's own pay as text, null when it states none. */
export function useStatedPay(job: () => Job) {
  const t = useT();
  const locale = useLocale();
  return () =>
    payRange(job().pay, locale(), {
      to: t("PAY.TO"),
      per: (p) => t("PAY.PER", { period: periods[p] ? t(periods[p]) : p }),
    }) ??
    job().pay_text ??
    null;
}

/** Company initial on a tinted tile, where Jobright shows the logo. */
export function CompanyTile(props: { job: Job; size: "sm" | "lg" }) {
  const initial = () =>
    (props.job.company ?? props.job.title).trim().charAt(0).toUpperCase();
  return (
    <div
      class={[
        "grid shrink-0 place-items-center rounded-lg bg-muted font-semibold text-muted-foreground",
        props.size === "lg" ? "size-18 text-2xl" : "size-10 text-base",
      ]}
      aria-hidden="true"
    >
      {initial()}
    </div>
  );
}

const roundButton =
  "grid size-8 place-items-center rounded-full bg-muted text-foreground transition-colors hover:bg-accent [&>span]:size-4";

export function SaveButton(props: { job: Job }) {
  const t = useT();
  const collections = useCollections();
  const saved = () => collections.isSaved(props.job.id);
  return (
    <button
      type="button"
      class={[roundButton, { "bg-destructive/15! text-destructive": saved() }]}
      aria-pressed={saved() ? "true" : "false"}
      title={saved() ? t("JOB.UNSAVE") : t("JOB.SAVE")}
      aria-label={saved() ? t("JOB.UNSAVE") : t("JOB.SAVE")}
      onClick={() => collections.toggleSaved(props.job)}
    >
      <span class="icon-[lucide--heart]" aria-hidden="true" />
    </button>
  );
}

export function AppliedButton(props: { job: Job }) {
  const t = useT();
  const collections = useCollections();
  const applied = () => collections.isApplied(props.job.id);
  return (
    <button
      type="button"
      class={[roundButton, { "bg-brand/25!": applied() }]}
      aria-pressed={applied() ? "true" : "false"}
      title={applied() ? t("JOB.APPLIED") : t("JOB.MARK_APPLIED")}
      aria-label={applied() ? t("JOB.APPLIED") : t("JOB.MARK_APPLIED")}
      onClick={() => collections.markApplied(props.job)}
    >
      <span class="icon-[lucide--check-check]" aria-hidden="true" />
    </button>
  );
}

/** Dark tile on the right of a card, where Jobright shows the match score. Ours leads with pay. */
export function SalaryTile(props: { job: Job }) {
  const t = useT();
  const stated = useStatedPay(() => props.job);
  return (
    <div
      class={[
        "flex items-center justify-between gap-2 rounded-xl bg-linear-to-r from-tile px-4 py-3 text-white sm:flex-col sm:justify-center sm:bg-linear-to-b sm:p-4 sm:text-center",
        stated() ? "to-tile-stated" : "to-tile-pending",
      ]}
    >
      <div class="text-[11px] font-medium tracking-wider text-white/70 uppercase">
        {t("SALARY.TITLE")}
      </div>
      <Show
        when={stated()}
        fallback={
          <>
            <div class="hidden size-16 place-items-center rounded-full border-2 border-dashed border-white/30 text-xl text-white/70 sm:grid">
              ?
            </div>
            <div class="text-sm font-semibold uppercase">
              {t("SALARY.PENDING")}
            </div>
          </>
        }
      >
        {(text) => (
          <>
            <div class="text-lg leading-snug font-semibold text-brand">
              {text()}
            </div>
            <div class="text-[11px] font-medium text-white/70">
              {t("SALARY.STATED")}
            </div>
          </>
        )}
      </Show>
    </div>
  );
}

export function EmptyState(props: {
  icon: string;
  title: string;
  text: string;
  action: { href: string; label: string };
}) {
  return (
    <div class="mx-auto my-16 flex max-w-md flex-col items-center gap-3 rounded-2xl bg-card p-10 text-center ring-1 ring-foreground/10">
      <div class="mb-2 grid size-16 place-items-center rounded-2xl bg-brand/15">
        <span class={[props.icon, "size-8"]} aria-hidden="true" />
      </div>
      <p class="font-semibold">{props.title}</p>
      <p class="text-sm text-muted-foreground">{props.text}</p>
      <a
        href={props.action.href}
        class="mt-3 inline-flex h-10 items-center rounded-full bg-primary px-8 text-sm font-semibold text-primary-foreground hover:bg-primary/80"
      >
        {props.action.label}
      </a>
    </div>
  );
}
