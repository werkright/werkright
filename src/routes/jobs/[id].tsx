import { Title } from "@solidjs/meta";
import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { Errored, createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { JobActionBar } from "../../components/pages/job/job-action-bar";
import { JobDescription } from "../../components/pages/job/job-description";
import { JobSummary } from "../../components/pages/job/job-summary";
import { OriginalCard } from "../../components/pages/job/original-card";
import { SalaryPanel } from "../../components/pages/job/salary-panel";
import { SimilarPay } from "../../components/pages/job/similar-pay";
import { getJob } from "../../lib/api/queries";

export const route = {
  preload: ({ params }) => {
    void getJob(params.id ?? "");
  },
} satisfies RouteDefinition;

/** Jobright's detail layout: action bar, one card with a score panel, tools on the right. */
export default function JobPage(props: RouteProps<"/jobs/:id">) {
  const job = createMemo(() => getJob(props.params.id));
  return (
    <div class="mx-auto flex max-w-7xl gap-4">
      <Title>{`${job().title} · ${env.VITE_APP_NAME}`}</Title>
      <div class="flex min-w-0 flex-1 flex-col gap-3">
        <JobActionBar job={job()} />
        <article class="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
          <div class="flex flex-col gap-6 lg:flex-row">
            <JobSummary job={job()} />
            <SalaryPanel job={job()} />
          </div>
          <JobDescription job={job()} />
        </article>
      </div>
      <aside class="hidden w-80 shrink-0 xl:block">
        <div class="sticky top-24 flex flex-col gap-3">
          <OriginalCard job={job()} />
          {/* A side widget must not take the page down when its read fails. */}
          <Errored fallback={null}>
            <SimilarPay job={job()} />
          </Errored>
        </div>
      </aside>
    </div>
  );
}
