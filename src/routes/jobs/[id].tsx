import { Link, Title } from "@solidjs/meta";
import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { AppPage } from "@/components/layout/app/app-page";
import { JobActionBar } from "@/components/pages/job/job-action-bar";
import { JobDetailCard } from "@/components/pages/job/job-detail-card";
import { JobTools } from "@/components/pages/job/job-tools";
import { getJob } from "@/lib/api/queries";
import { JobPostingData } from "@/components/pages/job/job-posting-data";
import { useLocale } from "@/i18n";
import { localizedHref } from "@/i18n/routing";

export const route = {
  preload: ({ params }) => {
    void getJob(params.id ?? "");
  },
} satisfies RouteDefinition;

/** Jobright's detail inside the shell, action bar, the tabbed card, tools on the right. */
export default function JobPage(props: RouteProps<"/jobs/:id">) {
  const job = createMemo(() => getJob(props.params.id));
  const locale = useLocale();
  return (
    <AppPage aside={<JobTools job={job()} />}>
      <Title>{`${job().title} · ${env.VITE_APP_NAME}`}</Title>
      {/* Every ad of a group points search engines at its lead ad. */}
      <Link
        rel="canonical"
        href={`${env.VITE_SITE_URL}${localizedHref(locale(), "/jobs/:id", { id: job().lead_id })}`}
      />
      <JobPostingData job={job()} />
      <JobActionBar job={job()} />
      <JobDetailCard job={job()} />
    </AppPage>
  );
}
