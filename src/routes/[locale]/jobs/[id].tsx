import { Title } from "@solidjs/meta";
import { type RouteDefinition, type RouteProps } from "@solidjs/router";
import { Show, createMemo } from "solid-js";
import Icon from "../../../components/icon";
import { workplaceKey } from "../../../components/job-card";
import SalaryPanel from "../../../components/salary-panel";
import { buttonVariants } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { useLocale, useT } from "../../../i18n";
import { getJob } from "../../../lib/api";
import { ago, sourceName } from "../../../lib/format";

export const route = {
  preload: ({ params }) => {
    void getJob(params.id ?? "");
  },
} satisfies RouteDefinition;

export default function JobPage(props: RouteProps<"/:locale/jobs/:id">) {
  const t = useT();
  const locale = useLocale();
  const job = createMemo(() => getJob(props.params.id));
  return (
    <div class="mx-auto flex max-w-5xl flex-col gap-5">
      <Title>{`${job().title} · werkright`}</Title>
      <a
        href={`/${locale()}`}
        class={[
          buttonVariants("ghost", "sm"),
          "self-start text-muted-foreground",
        ]}
      >
        <Icon name="back" class="size-4" />
        {t("DETAIL.BACK")}
      </a>
      <Card class="flex">
        <div class="flex min-w-0 flex-1 flex-col gap-4 p-6">
          <div class="text-sm text-muted-foreground">
            {job().company} ·{" "}
            {t("JOB.VIA", { source: sourceName(job().source) })} ·{" "}
            {ago(job().posted_at ?? job().first_seen, locale())}
          </div>
          <h2 class="text-2xl font-semibold tracking-tight">{job().title}</h2>
          <dl class="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <div class="flex items-center gap-2">
              <Icon name="pin" class="size-4" />
              {job().locations.join(" · ") || t("JOB.LOCATION_UNKNOWN")}
            </div>
            <Show when={workplaceKey(job().workplace)}>
              {(key) => (
                <div class="flex items-center gap-2">
                  <Icon name="home" class="size-4" />
                  {t(key())}
                </div>
              )}
            </Show>
            <Show when={job().employment_type}>
              {(type) => (
                <div class="flex items-center gap-2">
                  <Icon name="clock" class="size-4" />
                  {type()}
                </div>
              )}
            </Show>
          </dl>
          <div>
            <a
              href={job().url}
              target="_blank"
              rel="noopener"
              class={buttonVariants("default", "lg")}
            >
              {t("JOB.ORIGINAL")}
              <Icon name="external" class="size-4" />
            </a>
          </div>
        </div>
        <SalaryPanel job={job()} detailed />
      </Card>
      <Card class="p-6">
        <h3 class="mb-3 font-semibold">{t("DETAIL.DESCRIPTION")}</h3>
        <Show
          when={job().description}
          fallback={
            <p class="text-muted-foreground">{t("DETAIL.NO_DESCRIPTION")}</p>
          }
        >
          {(text) => (
            <p class="leading-relaxed whitespace-pre-line text-foreground/90">
              {text()}
            </p>
          )}
        </Show>
      </Card>
    </div>
  );
}
