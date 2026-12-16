import { Title } from "@solidjs/meta";
import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { AppAside, AppMain, AppPage } from "@/components/layout/app/app-page";
import { JobActionBar } from "@/components/pages/job/job-action-bar";
import { JobDetailCard } from "@/components/pages/job/job-detail-card";
import { JobTools } from "@/components/pages/job/job-tools";
import { getJob } from "@/lib/api/queries";

export const route = {
  preload: ({ params }) => {
    void getJob(params.id ?? "");
  },
} satisfies RouteDefinition;

/** Jobright's detail inside the shell, action bar, the tabbed card, tools on the right. */
export default function JobPage(props: RouteProps<"/jobs/:id">) {
  const job = createMemo(() => getJob(props.params.id));
  return (
    <AppPage>
      <Title>{`${job().title} · ${env.VITE_APP_NAME}`}</Title>
      <AppMain>
        <JobActionBar job={job()} />
        <JobDetailCard job={job()} />
      </AppMain>
      <AppAside>
        <JobTools job={job()} />
      </AppAside>
    </AppPage>
  );
}
