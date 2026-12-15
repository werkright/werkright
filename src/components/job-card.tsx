import { Show } from "solid-js";
import { useLocale, useT, type MessageKey } from "../i18n";
import type { Job } from "../openapi";
import { ago, isNew, sourceName } from "../lib/format";
import SalaryPanel from "./salary-panel";
import { useHref } from "../i18n/routing";
import { Badge } from "./ui/badge";
import { buttonVariants } from "./ui/button";
import { Card } from "./ui/card";

export function workplaceKey(w?: string | null): MessageKey | null {
  const v = (w ?? "").toLowerCase();
  if (v.includes("remote")) return "JOB.WORKPLACE.REMOTE";
  if (v.includes("hybrid")) return "JOB.WORKPLACE.HYBRID";
  if (v.includes("onsite") || v.includes("on-site") || v.includes("office"))
    return "JOB.WORKPLACE.ONSITE";
  return null;
}

export default function JobCard(props: { job: Job }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const initial = () =>
    (props.job.company ?? props.job.title).trim().charAt(0).toUpperCase();
  const place = () =>
    props.job.locations.filter(Boolean).slice(0, 2).join(" · ") ||
    t("JOB.LOCATION_UNKNOWN");
  const when = () => props.job.posted_at ?? props.job.first_seen;
  return (
    <Card class="flex transition-shadow hover:ring-foreground/20">
      <div class="flex min-w-0 flex-1 flex-col gap-4 p-5">
        <div class="flex gap-4">
          <div class="grid size-12 shrink-0 place-items-center rounded-lg bg-muted text-lg font-semibold text-muted-foreground">
            {initial()}
          </div>
          <div class="min-w-0">
            <div class="mb-1.5 flex flex-wrap gap-1.5">
              <Badge variant="secondary">{ago(when(), locale())}</Badge>
              <Show when={isNew(props.job.first_seen)}>
                <Badge variant="success">{t("JOB.NEW")}</Badge>
              </Show>
            </div>
            <a
              href={href("/jobs/:id", { id: props.job.id })}
              class="block truncate text-base font-semibold hover:underline"
            >
              {props.job.title}
            </a>
            <div class="truncate text-sm text-muted-foreground">
              {props.job.company}
              <span class="opacity-70">
                {" "}
                · {t("JOB.VIA", { source: sourceName(props.job.source) })}
              </span>
            </div>
          </div>
        </div>
        <dl class="grid grid-cols-1 gap-x-6 gap-y-2 text-sm text-muted-foreground sm:grid-cols-2">
          <div class="flex items-center gap-2">
            <span class="icon-[lucide--map-pin] size-4" aria-hidden="true" />
            {place()}
          </div>
          <Show when={workplaceKey(props.job.workplace)}>
            {(key) => (
              <div class="flex items-center gap-2">
                <span class="icon-[lucide--house] size-4" aria-hidden="true" />
                {t(key())}
              </div>
            )}
          </Show>
          <Show when={props.job.employment_type}>
            {(type) => (
              <div class="flex items-center gap-2">
                <span class="icon-[lucide--clock] size-4" aria-hidden="true" />
                <span class="truncate">{type()}</span>
              </div>
            )}
          </Show>
        </dl>
        <div class="mt-auto flex justify-end">
          <a
            href={props.job.url}
            target="_blank"
            rel="noopener"
            class={buttonVariants()}
          >
            {t("JOB.ORIGINAL")}
            <span
              class="icon-[lucide--external-link] size-4"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
      <SalaryPanel job={props.job} />
    </Card>
  );
}
