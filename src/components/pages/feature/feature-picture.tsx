import { For, Match, Show, Switch } from "solid-js";
import JobCard from "@/components/elements/job/job-card";
import { Badge } from "@/components/ui/badge";
import { useLocale, useT } from "@/i18n";
import {
  FEATURE_CHAT,
  FEATURE_SHEETS,
  type FeaturePicture as Picture,
} from "@/lib/config/features";
import { formatDay } from "@/lib/utils/format";
import type { Job, JobKind, Page, Salaries } from "@/openapi";
import { FeatureArt } from "../home/feature-art";

type CardKind = Extract<Picture, { card: unknown }>["card"];
type SheetId = Extract<Picture, { sheet: unknown }>["sheet"];

const stated = (job: Job) => Boolean(job.pay ?? job.pay_elsewhere);

/** The first live job that shows what the text beside it says. */
function example(kind: CardKind, jobs: Job[]) {
  if (kind === "stated")
    return (
      jobs.find((job) => job.pay?.period === "year" && job.pay.max) ??
      jobs.find(stated)
    );
  if (kind === "estimated")
    // The merged ones are the other picture of the project page.
    return jobs.find(
      (job) => job.pay_estimate && !stated(job) && !job.also_on.length,
    );
  return jobs.toSorted((a, b) => b.also_on.length - a.also_on.length)[0];
}

/** The picture beside a text of a feature page. */
export function FeaturePicture(props: {
  picture: Picture;
  jobs: Page;
  pay: Salaries;
  kind: JobKind;
}) {
  return (
    <Switch>
      <Match when={"card" in props.picture && props.picture.card}>
        {(kind) => <LiveCard job={example(kind(), props.jobs.jobs)} />}
      </Match>
      <Match when={"sheet" in props.picture && props.picture.sheet}>
        {(id) => <SheetPicture id={id()} />}
      </Match>
      <Match when={"chat" in props.picture}>
        <ChatPicture />
      </Match>
      <Match when={"art" in props.picture && props.picture.art}>
        {(id) => (
          <div class="aspect-728/546 w-full overflow-hidden rounded-3xl bg-panel">
            <FeatureArt
              id={id()}
              jobs={props.jobs}
              pay={props.pay}
              kind={props.kind}
            />
          </div>
        )}
      </Match>
    </Switch>
  );
}

function LiveCard(props: { job: Job | undefined }) {
  const t = useT();
  return (
    <Show when={props.job}>
      {(job) => (
        <div class="rounded-3xl bg-panel p-3 lg:p-8">
          <JobCard job={job()} />
          <p class="mt-3 text-center text-xs text-muted-foreground">
            {t("FEATURES.LIVE")}
          </p>
        </div>
      )}
    </Show>
  );
}

const MARKS = {
  full: "bg-leaf text-white",
  line: "text-leaf ring-1 ring-leaf ring-inset",
  quiet: "bg-muted text-muted-foreground",
};

function SheetPicture(props: { id: SheetId }) {
  const t = useT();
  const locale = useLocale();
  const sheet = () => FEATURE_SHEETS[props.id];
  return (
    <div class="grid grid-cols-1 place-items-center rounded-3xl bg-panel px-4 py-8 lg:min-h-105 lg:px-12">
      <div class="relative w-full max-w-108">
        <div
          class="absolute inset-0 -rotate-4 rounded-3xl bg-sprout"
          aria-hidden="true"
        />
        <div class="relative rounded-3xl bg-card p-5 shadow-[0_8px_32px_rgb(0_0_0/0.05)] lg:p-7">
          <div class="flex items-center justify-between gap-3">
            <span class="text-base/6 font-semibold lg:text-lg/6">
              {t(sheet().title)}
            </span>
            <Show when={sheet().badge}>
              {(badge) => (
                <Badge variant="brand" size="tag">
                  {t(badge())}
                </Badge>
              )}
            </Show>
          </div>
          <ul class="mt-4 flex flex-col gap-2.5">
            <For each={sheet().rows}>
              {(row) => (
                <li class="flex items-center gap-3 rounded-xl border border-foreground/8 px-3 py-2.5">
                  <span
                    class={[
                      "grid size-8 shrink-0 place-items-center rounded-full",
                      MARKS[row.mark],
                    ]}
                    aria-hidden="true"
                  >
                    <span class={[row.icon, "size-4"]} />
                  </span>
                  <span class="min-w-0 flex-1 text-sm/5 font-medium hyphens-auto">
                    {t(row.text)}
                    <Show when={row.note}>
                      {(note) => (
                        <span class="block text-[13px]/4.5 font-normal text-muted-foreground">
                          {t(note())}
                        </span>
                      )}
                    </Show>
                  </span>
                  <Show when={row.day}>
                    {(day) => (
                      <span class="shrink-0 text-[13px] text-muted-foreground">
                        {formatDay(day(), locale())}
                      </span>
                    )}
                  </Show>
                  <Show when={row.add}>
                    <span class="shrink-0 rounded-lg bg-muted px-2.5 py-1 text-[13px]">
                      {t("MATCH.HAVE")}
                    </span>
                  </Show>
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ChatPicture() {
  const t = useT();
  return (
    <div class="flex flex-col justify-center gap-3 rounded-3xl bg-panel px-4 py-8 lg:min-h-105 lg:px-12">
      <For each={FEATURE_CHAT}>
        {(line) => (
          <p
            class={[
              "max-w-[85%] rounded-3xl px-4 py-3 text-sm/5.5 lg:text-base/6",
              line.own
                ? "self-end rounded-br-md bg-leaf text-white"
                : "self-start rounded-bl-md bg-card shadow-[0_4px_16px_rgb(0_0_0/0.04)]",
            ]}
          >
            {t(line.text)}
          </p>
        )}
      </For>
    </div>
  );
}
